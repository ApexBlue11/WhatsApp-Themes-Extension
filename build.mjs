import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname);
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'icons'), { recursive: true });

// Pure-Node PNG icon generator (aurora glass squircle with "W" wave mark)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writeIconPng(outPath, size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const rCorner = size * 0.24;
  for (let y = 0; y < size; y++) {
    const rowOff = y * (size * 4 + 1);
    raw[rowOff] = 0;
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dx = Math.max(Math.abs(px - size / 2) - (size / 2 - rCorner), 0);
      const dy = Math.max(Math.abs(py - size / 2) - (size / 2 - rCorner), 0);
      const dist = Math.hypot(dx, dy);
      const alphaCov = Math.max(0, Math.min(1, rCorner - dist + 0.75));
      const u = x / (size - 1);
      const v = y / (size - 1);

      // Deep slate -> aurora teal -> indigo -> rose glow gradient
      const glow = Math.exp(-((u - 0.28) ** 2 + (v - 0.25) ** 2) * 5.2);
      const glow2 = Math.exp(-((u - 0.78) ** 2 + (v - 0.75) ** 2) * 4.5);
      let r = 10 + 20 * v + 45 * glow + 128 * glow2;
      let g = 18 + 38 * u + 195 * glow + 72 * glow2;
      let b = 34 + 58 * u + 160 * glow + 210 * glow2;

      // Subtle inner glass rim
      if (dist > rCorner - Math.max(1.2, size * 0.035) && dist < rCorner) {
        r += 70; g += 90; b += 110;
      }

      // Stylized "W" wave stroke in crisp white/mint
      const nx = (u - 0.5) / 0.34;
      const ny = (v - 0.52) / 0.24;
      let stroke = 0;
      if (Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.25) {
        const segs = [
          [-0.95, -0.78, -0.45, 0.76],
          [-0.45, 0.76, 0.0, -0.18],
          [0.0, -0.18, 0.45, 0.76],
          [0.45, 0.76, 0.95, -0.78],
        ];
        const thick = size <= 16 ? 0.28 : 0.20;
        for (const [x1, y1, x2, y2] of segs) {
          const sx = x2 - x1;
          const sy = y2 - y1;
          const t = Math.max(0, Math.min(1, ((nx - x1) * sx + (ny - y1) * sy) / (sx * sx + sy * sy)));
          const d = Math.hypot(nx - (x1 + t * sx), ny - (y1 + t * sy));
          stroke = Math.max(stroke, Math.max(0, Math.min(1, (thick - d) * 8 + 0.5)));
        }
      }
      r = r * (1 - stroke) + 240 * stroke;
      g = g * (1 - stroke) + 252 * stroke;
      b = b * (1 - stroke) + 250 * stroke;

      const idx = rowOff + 1 + x * 4;
      raw[idx] = Math.max(0, Math.min(255, Math.round(r)));
      raw[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      raw[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      raw[idx + 3] = Math.max(0, Math.min(255, Math.round(alphaCov * 255)));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(outPath, png);
}

for (const sz of [16, 48, 128]) {
  writeIconPng(path.join(dist, 'icons', `icon${sz}.png`), sz);
}

// Emit flat-path manifest inside dist/ while keeping root manifest.json pointing to dist/
// so loading EITHER the repo root OR dist/ unpacked in Chrome works cleanly.
const rootManifestText = fs.readFileSync(path.join(root, 'manifest.json'), 'utf8');
const distManifestText = rootManifestText.replaceAll('"dist/', '"');
fs.writeFileSync(path.join(dist, 'manifest.json'), distManifestText, 'utf8');
for (const [srcRel, dstRel] of [
  ['src/popup/popup.html', 'popup.html'],
  ['src/popup/popup.css', 'popup.css'],
  ['src/sidepanel/sidepanel.html', 'sidepanel.html'],
  ['src/sidepanel/sidepanel.css', 'sidepanel.css'],
]) {
  fs.copyFileSync(path.join(root, srcRel), path.join(dist, dstRel));
}

const common = {
  bundle: true,
  format: 'iife',
  target: ['chrome120'],
  sourcemap: false,
  minify: false,
  logLevel: 'info',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
};

const entries = [
  ['src/startup.ts', 'startup.js'],
  ['src/content.ts', 'content.js'],
  ['src/background.ts', 'background.js'],
  ['src/core/fx-worker.ts', 'fx-worker.js'],
  ['src/popup/popup.ts', 'popup.js'],
  ['src/sidepanel/sidepanel.ts', 'sidepanel.js'],
];

await Promise.all(
  entries.map(([entry, outfile]) =>
    esbuild.build({
      ...common,
      entryPoints: [path.join(root, entry)],
      outfile: path.join(dist, outfile),
    }),
  ),
);

console.log('WA Studio build complete -> dist/');
