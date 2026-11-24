#!/usr/bin/env node
/**
 * Generates the PWA icons (192/512) with a dependency-free PNG encoder.
 * Run: node scripts/generate-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(size, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

const BG = hex('#090d16');
const SHIELD_TOP = hex('#34d399');
const SHIELD_BOTTOM = hex('#047857');
const INNER = hex('#0a1526');
const PULSE = hex('#a7f3d0');

const PULSE_PATH = [
  [0.35, 0.475],
  [0.435, 0.475],
  [0.48, 0.355],
  [0.535, 0.585],
  [0.578, 0.475],
  [0.655, 0.475],
];

function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function shieldHalfWidth(v) {
  const dy = (v - 0.34) / 0.5;
  if (dy < -1 || dy > 1) return 0;
  return 0.3 * Math.sqrt(Math.max(0, 1 - dy * dy));
}

function insideRoundedRect(u, v, size, radius) {
  const margin = 0.02;
  const min = margin;
  const max = 1 - margin;
  if (u < min || u > max || v < min || v > max) return false;
  const r = radius;
  const cx = Math.min(Math.max(u, min + r), max - r);
  const cy = Math.min(Math.max(v, min + r), max - r);
  return Math.hypot(u - cx, v - cy) <= r;
}

function shade(u, v) {
  // Background card
  if (!insideRoundedRect(u, v, 1, 0.22)) return [0, 0, 0, 0];

  const radial = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.12) / 0.75);
  let color = mix(BG, SHIELD_TOP, radial * 0.1);

  const halfWidth = shieldHalfWidth(v);
  if (v >= 0.155 && v <= 0.845 && Math.abs(u - 0.5) <= halfWidth) {
    const t = Math.max(0, Math.min(1, (v - 0.155) / 0.69));
    color = mix(SHIELD_TOP, SHIELD_BOTTOM, t);

    const innerHalf = halfWidth - 0.036;
    const innerV = v >= 0.195 && v <= 0.805;
    if (innerV && Math.abs(u - 0.5) <= innerHalf) {
      color = mix(INNER, SHIELD_TOP, 0.035);
      for (let i = 0; i < PULSE_PATH.length - 1; i += 1) {
        const [ax, ay] = PULSE_PATH[i];
        const [bx, by] = PULSE_PATH[i + 1];
        if (distanceToSegment(u, v, ax, ay, bx, by) <= 0.023) {
          color = PULSE;
          break;
        }
      }
    }
  }

  return [color[0], color[1], color[2], 255];
}

function render(size, samples = 3) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const u = (x + (sx + 0.5) / samples) / size;
          const v = (y + (sy + 0.5) / samples) / size;
          const [cr, cg, cb, ca] = shade(u, v);
          const alpha = ca / 255;
          r += cr * alpha;
          g += cg * alpha;
          b += cb * alpha;
          a += alpha;
        }
      }
      const count = samples * samples;
      const coverage = a / count;
      const offset = (y * size + x) * 4;
      rgba[offset] = coverage > 0 ? Math.round(r / a) : 0;
      rgba[offset + 1] = coverage > 0 ? Math.round(g / a) : 0;
      rgba[offset + 2] = coverage > 0 ? Math.round(b / a) : 0;
      rgba[offset + 3] = Math.round(coverage * 255);
    }
  }
  return rgba;
}

mkdirSync('public', { recursive: true });
for (const size of [192, 512]) {
  const rgba = render(size, size >= 512 ? 3 : 4);
  const png = encodePng(size, rgba);
  writeFileSync(`public/icon-${size}.png`, png);
  console.log(`public/icon-${size}.png (${png.length} bytes)`);
}
