const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const iconsDir = path.join(__dirname, '..', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Write the SVG master icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#042f2e" />
      <stop offset="50%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#0f766e" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf" />
      <stop offset="50%" stop-color="#06b6d4" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#f59e0b" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>
  
  <!-- App Icon Background -->
  <rect width="512" height="512" rx="115" fill="url(#bgGrad)" />
  <rect width="504" height="504" x="4" y="4" rx="111" fill="none" stroke="rgba(45, 212, 191, 0.3)" stroke-width="6" />

  <!-- Outer ambient ring -->
  <circle cx="256" cy="256" r="190" fill="none" stroke="rgba(20, 184, 166, 0.15)" stroke-width="2" stroke-dasharray="8 8" />

  <!-- Infinity & Life Symbol -->
  <g filter="url(#shadow)">
    <!-- Infinity loop left loop -->
    <path d="M 180 256 C 130 190, 80 200, 80 256 C 80 312, 130 322, 180 256 Z" 
          fill="none" stroke="url(#glowGrad)" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
    
    <!-- Infinity loop right loop -->
    <path d="M 332 256 C 382 190, 432 200, 432 256 C 432 312, 382 322, 332 256 Z" 
          fill="none" stroke="url(#glowGrad)" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Central crossing paths -->
    <path d="M 180 256 C 218 206, 294 306, 332 256" 
          fill="none" stroke="url(#glowGrad)" stroke-width="32" stroke-linecap="round"/>
          
    <!-- Life leaf / Growth heart in center -->
    <path d="M 256 120 C 270 170, 310 200, 256 260 C 202 200, 242 170, 256 120 Z"
          fill="url(#goldGrad)" opacity="0.95" />
          
    <circle cx="256" cy="256" r="16" fill="#ffffff" />
  </g>

  <!-- Typography initials / Brand Accent -->
  <text x="256" y="390" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" 
        fill="#f8fafc" text-anchor="middle" letter-spacing="4">VIDA INTEGRADA</text>
  <text x="256" y="425" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="600" 
        fill="#2dd4bf" text-anchor="middle" letter-spacing="2">TECH INFINITY</text>
</svg>`;

fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svgContent.trim());
console.log('Created icon.svg');

// Function to generate raw PNG with CRC32 and zlib deflate
function createPng(size) {
  const width = size;
  const height = size;
  
  // Row data: each row begins with filter type 0 (None), then width * 4 bytes (RGBA)
  const rowLength = 1 + width * 4;
  const rawData = Buffer.alloc(rowLength * height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = width * 0.45;
  const cornerR = width * 0.22;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLength;
    rawData[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;

      // Rounded rect check
      let inBounds = true;
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const maxInner = cx - cornerR;

      if (dx > maxInner && dy > maxInner) {
        const cornerDist = Math.hypot(dx - maxInner, dy - maxInner);
        if (cornerDist > cornerR) {
          inBounds = false;
        }
      }

      if (!inBounds) {
        // Transparent
        rawData[pixelOffset] = 0;
        rawData[pixelOffset + 1] = 0;
        rawData[pixelOffset + 2] = 0;
        rawData[pixelOffset + 3] = 0;
        continue;
      }

      // Background gradient: Teal (#0f766e) -> Slate (#0f172a) -> Emerald (#042f2e)
      const t = (x + y) / (width + height);
      let r = Math.round(15 * (1 - t) + 4 * t);
      let g = Math.round(118 * (1 - t) + 47 * t);
      let b = Math.round(110 * (1 - t) + 46 * t);
      let a = 255;

      // Infinity symbol distance approximation
      // Two circles at cx - r/2 and cx + r/2
      const loopOffset = width * 0.2;
      const loopRadius = width * 0.17;
      const loopThickness = width * 0.055;

      const dLeft = Math.abs(Math.hypot(x - (cx - loopOffset), y - cy) - loopRadius);
      const dRight = Math.abs(Math.hypot(x - (cx + loopOffset), y - cy) - loopRadius);
      const minLoopD = Math.min(dLeft, dRight);

      if (minLoopD < loopThickness) {
        // Cyan / Teal bright glow
        const glow = 1 - (minLoopD / loopThickness);
        r = Math.round(r * (1 - glow) + 45 * glow);
        g = Math.round(g * (1 - glow) + 212 * glow);
        b = Math.round(b * (1 - glow) + 191 * glow);
      }

      // Center leaf / golden center
      const dCenter = Math.hypot(x - cx, y - (cy - width * 0.12));
      if (dCenter < width * 0.08) {
        r = 251;
        g = 191;
        b = 36;
      }

      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  // Compress data with Deflate
  const compressedData = zlib.deflateSync(rawData);

  // CRC32 table & calculation
  function crc32(buf) {
    let crc = 0 ^ (-1);
    for (let i = 0; i < buf.length; i++) {
      let byte = buf[i];
      for (let j = 0; j < 8; j++) {
        const bit = (crc ^ byte) & 1;
        crc = (crc >>> 1) ^ (bit ? 0xedb88320 : 0);
        byte >>>= 1;
      }
    }
    return (crc ^ (-1)) >>> 0;
  }

  function makeChunk(type, data) {
    const typeBuf = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);

    const crcBuf = Buffer.alloc(4);
    const toCrc = Buffer.concat([typeBuf, data]);
    crcBuf.writeUInt32BE(crc32(toCrc), 0);

    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 72, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // Color type: RGBA
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), createPng(192));
console.log('Created icon-192.png');
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), createPng(512));
console.log('Created icon-512.png');
fs.writeFileSync(path.join(iconsDir, 'favicon.png'), createPng(64));
console.log('Created favicon.png');
