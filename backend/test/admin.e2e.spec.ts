/** Admin features against a real Postgres. Needs migrations + seed applied (DATABASE_URL set). */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { configure } from '../src/setup';

const run = process.env.DATABASE_URL ? describe : describe.skip;
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);

run('admin dashboard API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let admin: string;
  let user: string;

  beforeAll(async () => {
    process.env.JWT_SECRET ||= 'test-secret-test-secret-test-secret-123';
    process.env.UPLOAD_DIR = 'uploads-test';
    process.env.WHATSAPP_MODE = 'log';
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configure(app);
    await app.init();
    prisma = app.get(PrismaService);
    const a = await request(app.getHttpServer()).post('/api/auth/login').send({ email: process.env.SEED_ADMIN_EMAIL ?? 'admin@3riq.local', password: process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!' }).expect(201);
    admin = a.body.accessToken;
    const u = await request(app.getHttpServer()).post('/api/auth/register').send({ email: `adm-${Date.now()}@example.com`, password: 'password123', name: 'Buyer' }).expect(201);
    user = u.body.accessToken;
  });
  afterAll(async () => { rmSync(resolve('uploads-test'), { recursive: true, force: true }); await app.close(); });

  it('blocks customers from admin routes', async () => {
    await request(app.getHttpServer()).get('/api/admin/stats').set('Authorization', `Bearer ${user}`).expect(403);
    await request(app.getHttpServer()).post('/api/admin/uploads').set('Authorization', `Bearer ${user}`).attach('file', PNG, 'a.png').expect(403);
  });

  it('uploads a real image, rejects a fake one', async () => {
    const ok = await request(app.getHttpServer()).post('/api/admin/uploads').set('Authorization', `Bearer ${admin}`).attach('file', PNG, 'photo.png').expect(201);
    expect(ok.body.url).toMatch(/^\/uploads\/[0-9a-f-]+\.png$/);
    expect(existsSync(resolve('uploads-test', ok.body.url.split('/').pop()))).toBe(true);
    await request(app.getHttpServer()).post('/api/admin/uploads').set('Authorization', `Bearer ${admin}`).attach('file', Buffer.from('<script>alert(1)</script>'), 'x.png').expect(400);
  });

  it('returns stats and adds a variant', async () => {
    const s = await request(app.getHttpServer()).get('/api/admin/stats').set('Authorization', `Bearer ${admin}`).expect(200);
    expect(s.body.activeProducts).toBeGreaterThan(0);
    const p = await prisma.product.findFirstOrThrow();
    const sku = `TEST-${Date.now()}`;
    const v = await request(app.getHttpServer()).post(`/api/admin/products/${p.id}/variants`).set('Authorization', `Bearer ${admin}`).send({ size: 'XXL', color: `Test${Date.now()}`, sku, stock: 4 }).expect(201);
    expect(v.body.stock).toBe(4);
    await prisma.variant.delete({ where: { id: v.body.id } });
  });

  it('logs a WhatsApp message (nothing is sent) when an order is placed and shipped', async () => {
    const variant = await prisma.variant.findFirstOrThrow({ where: { stock: { gt: 2 } } });
    const o = await request(app.getHttpServer()).post('/api/orders').set('Authorization', `Bearer ${user}`)
      .send({ customerName: 'Buyer', phone: '01012345678', governorate: 'Cairo', city: 'Nasr City', address: '12 Test Street', items: [{ variantId: variant.id, quantity: 1 }] }).expect(201);
    await request(app.getHttpServer()).patch(`/api/admin/orders/${o.body.id}/status`).set('Authorization', `Bearer ${admin}`).send({ status: 'CONFIRMED' }).expect(200);
    await new Promise((r) => setTimeout(r, 400));
    const rows = await prisma.notification.findMany({ where: { orderId: o.body.id }, orderBy: { createdAt: 'asc' } });
    expect(rows.map((r) => [r.event, r.status])).toEqual([['RECEIVED', 'LOGGED'], ['CONFIRMED', 'LOGGED']]);
    expect(rows[0].to).toBe('+201012345678');
    const log = await request(app.getHttpServer()).get('/api/admin/notifications').set('Authorization', `Bearer ${admin}`).expect(200);
    expect(log.body.length).toBeGreaterThan(1);
  });
});
