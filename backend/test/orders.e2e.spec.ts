/**
 * Integration test against a real Postgres (uses DATABASE_URL, migrations + seed must be applied).
 * Skipped automatically when DATABASE_URL is not set.
 */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configure } from '../src/setup';
import { PrismaService } from '../src/prisma/prisma.service';

const run = process.env.DATABASE_URL ? describe : describe.skip;

run('orders & stock (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let token: string;
  let adminToken: string;
  let variantId: string;
  const email = `test-${Date.now()}@example.com`;
  const shipTo = { customerName: 'Test User', phone: '01012345678', governorate: 'Cairo', city: 'Nasr City', address: '12 Test Street' };

  beforeAll(async () => {
    process.env.JWT_SECRET ||= 'test-secret-test-secret-test-secret-123';
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configure(app);
    await app.init();
    prisma = app.get(PrismaService);
    const reg = await request(app.getHttpServer()).post('/api/auth/register').send({ email, password: 'password123', name: 'Tester' }).expect(201);
    token = reg.body.accessToken;
    const adm = await request(app.getHttpServer()).post('/api/auth/login').send({ email: process.env.SEED_ADMIN_EMAIL ?? 'admin@3riq.local', password: process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!' }).expect(201);
    adminToken = adm.body.accessToken;
    const v = await prisma.variant.findFirstOrThrow({ where: { product: { slug: 'sweatpants' } } });
    variantId = v.id;
    await prisma.variant.update({ where: { id: variantId }, data: { stock: 3 } });
  });

  afterAll(async () => { await app.close(); });

  const stock = async () => (await prisma.variant.findUniqueOrThrow({ where: { id: variantId } })).stock;

  it('rejects unauthenticated orders and non-admin admin calls', async () => {
    await request(app.getHttpServer()).post('/api/orders').send({}).expect(401);
    await request(app.getHttpServer()).get('/api/admin/orders').set('Authorization', `Bearer ${token}`).expect(403);
  });

  it('creates a COD order, decrements stock, adds shipping per governorate', async () => {
    const res = await request(app.getHttpServer()).post('/api/orders').set('Authorization', `Bearer ${token}`)
      .send({ ...shipTo, items: [{ variantId, quantity: 2 }] }).expect(201);
    expect(res.body.paymentMethod).toBe('COD');
    expect(res.body.status).toBe('PENDING');
    expect(res.body.subtotal).toBe(2100);
    expect(res.body.shippingFee).toBe(60);
    expect(res.body.total).toBe(2160);
    expect(await stock()).toBe(1);
    (global as any).orderId = res.body.id;
  });

  it('refuses to oversell', async () => {
    await request(app.getHttpServer()).post('/api/orders').set('Authorization', `Bearer ${token}`)
      .send({ ...shipTo, items: [{ variantId, quantity: 2 }] }).expect(409);
    expect(await stock()).toBe(1);
  });

  it('handles concurrent orders for the last unit without overselling', async () => {
    const results = await Promise.all([1, 2, 3].map(() =>
      request(app.getHttpServer()).post('/api/orders').set('Authorization', `Bearer ${token}`).send({ ...shipTo, items: [{ variantId, quantity: 1 }] })));
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(await stock()).toBe(0);
  });

  it('cancelling restores stock; invalid transitions are rejected', async () => {
    const id = (global as any).orderId;
    await request(app.getHttpServer()).patch(`/api/admin/orders/${id}/status`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'DELIVERED' }).expect(400);
    const before = await stock();
    await request(app.getHttpServer()).post(`/api/orders/${id}/cancel`).set('Authorization', `Bearer ${token}`).expect(201);
    expect(await stock()).toBe(before + 2);
    await request(app.getHttpServer()).patch(`/api/admin/orders/${id}/status`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'CONFIRMED' }).expect(400);
  });

  it('cart flow creates an order and empties the cart', async () => {
    await request(app.getHttpServer()).put('/api/cart/items').set('Authorization', `Bearer ${token}`).send({ variantId, quantity: 1 }).expect(200);
    const res = await request(app.getHttpServer()).post('/api/orders').set('Authorization', `Bearer ${token}`).send(shipTo).expect(201);
    expect(res.body.items).toHaveLength(1);
    const cart = await request(app.getHttpServer()).get('/api/cart').set('Authorization', `Bearer ${token}`).expect(200);
    expect(cart.body.items).toHaveLength(0);
  });
});
