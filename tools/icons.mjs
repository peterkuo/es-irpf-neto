// Custom minimalist payroll-split & bracket-step icon for es-irpf-neto (#f5f3ec + #d9a441 on #2f5746).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedBox(x, y, x1, y1, x2, y2, r) {
  if (x < x1 || x > x2 || y < y1 || y > y2) return false;
  const cx = Math.max(x1 + r, Math.min(x2 - r, x));
  const cy = Math.max(y1 + r, Math.min(y2 - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const r = n * 0.04;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Top split bar (net + tax wedge) & progressive IRPF stair bars below
      const topBarNet = inRoundedBox(u, v, n * 0.18, n * 0.22, n * 0.60, n * 0.34, r);
      const topBarTax = inRoundedBox(u, v, n * 0.64, n * 0.22, n * 0.82, n * 0.34, r);
      const step1 = inRoundedBox(u, v, n * 0.18, n * 0.44, n * 0.46, n * 0.54, r);
      const step2 = inRoundedBox(u, v, n * 0.18, n * 0.58, n * 0.64, n * 0.68, r);
      const step3 = inRoundedBox(u, v, n * 0.18, n * 0.72, n * 0.82, n * 0.82, r);
      let color = 0x2f5746;
      if (topBarTax) color = 0xd9a441;
      else if (topBarNet || step1 || step2 || step3) color = 0xf5f3ec;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
