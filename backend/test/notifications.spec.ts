import { cloudPayload, messageFor, toWhatsappNumber } from '../src/notifications/whatsapp';
import { sniffImage } from '../src/uploads/uploads.service';

describe('whatsapp helpers', () => {
  it('normalizes Egyptian numbers', () => {
    expect(toWhatsappNumber('01012345678')).toBe('201012345678');
    expect(toWhatsappNumber('+20 101 234 5678')).toBe('201012345678');
    expect(toWhatsappNumber('12345')).toBeNull();
  });
  it('builds a message per status and a template payload', () => {
    const m = messageFor('SHIPPED', 'Ahmed', 12)!;
    expect(m.template).toBe('order_shipped');
    expect(m.body).toContain('12');
    expect(messageFor('PENDING', 'A', 1)).toBeNull();
    const p = cloudPayload('201012345678', m, 'ar_EG');
    expect(p.type).toBe('template');
    expect(p.template.components[0].parameters).toHaveLength(2);
  });
});

describe('image sniffing', () => {
  it('accepts real images and rejects everything else', () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20)]);
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20)]);
    const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(8)]);
    expect(sniffImage(png)).toBe('png');
    expect(sniffImage(jpg)).toBe('jpg');
    expect(sniffImage(webp)).toBe('webp');
    expect(sniffImage(Buffer.from('<svg onload=alert(1)></svg>   '))).toBeNull();
    expect(sniffImage(Buffer.from('<html><script>alert(1)</script></html>'))).toBeNull();
  });
});
