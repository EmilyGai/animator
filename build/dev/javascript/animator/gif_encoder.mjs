// GIF89a animated encoder (Forever loop). Port of the classic omggif-style LZW writer.

/// Encode RGBA frames into one animated GIF Blob.
/// `delayCs` = delay per frame in hundredths of a second.
export function encodeGif(frames, width, height, delayCs = 10) {
  if (!frames.length) throw new Error("encodeGif needs frames");

  const { palette, indexed, colorDepth } = quantize(frames, width, height);
  const parts = [];

  // —— Header + Logical Screen Descriptor + Global Color Table ——
  const header = new Uint8Array(13 + palette.length);
  header[0] = 0x47;
  header[1] = 0x49;
  header[2] = 0x46;
  header[3] = 0x38;
  header[4] = 0x39;
  header[5] = 0x61; // GIF89a
  header[6] = width & 0xff;
  header[7] = (width >> 8) & 0xff;
  header[8] = height & 0xff;
  header[9] = (height >> 8) & 0xff;
  header[10] = 0x80 | (colorDepth - 1); // GCT present, size = 2^colorDepth
  header[11] = 0;
  header[12] = 0;
  header.set(palette, 13);
  parts.push(header);

  // —— Netscape loop forever ——
  parts.push(
    Uint8Array.of(
      0x21,
      0xff,
      0x0b,
      0x4e,
      0x45,
      0x54,
      0x53,
      0x43,
      0x41,
      0x50,
      0x45,
      0x32,
      0x2e,
      0x30,
      0x03,
      0x01,
      0x00,
      0x00,
      0x00,
    ),
  );

  const delay = Math.max(2, Math.min(0xffff, delayCs | 0));
  for (const pixels of indexed) {
    // Graphic Control Extension
    parts.push(
      Uint8Array.of(
        0x21,
        0xf9,
        0x04,
        0x00, // disposal 0, no transparency
        delay & 0xff,
        (delay >> 8) & 0xff,
        0x00,
        0x00,
      ),
    );
    // Image Descriptor
    const desc = new Uint8Array(10);
    desc[0] = 0x2c;
    desc[1] = 0;
    desc[2] = 0;
    desc[3] = 0;
    desc[4] = 0;
    desc[5] = width & 0xff;
    desc[6] = (width >> 8) & 0xff;
    desc[7] = height & 0xff;
    desc[8] = (height >> 8) & 0xff;
    desc[9] = 0x00;
    parts.push(desc);
    parts.push(lzwEncode(pixels, colorDepth));
  }

  parts.push(Uint8Array.of(0x3b));
  return new Blob(parts, { type: "image/gif" });
}

function quantize(frames, width, height) {
  const hist = new Map();
  for (const rgba of frames) {
    for (let i = 0; i < rgba.length; i += 4) {
      const key =
        ((rgba[i] & 0xf8) << 8) | ((rgba[i + 1] & 0xf8) << 3) | (rgba[i + 2] >> 3);
      hist.set(key, (hist.get(key) || 0) + 1);
    }
  }
  const ranked = [...hist.entries()].sort((a, b) => b[1] - a[1]);
  const maxColors = Math.min(256, Math.max(2, ranked.length));

  // colorDepth bits → 2^colorDepth entries in the global color table.
  let colorDepth = 1;
  while (1 << colorDepth < maxColors) colorDepth++;
  if (colorDepth < 2) colorDepth = 2; // GIF LZW requires min code size ≥ 2
  const gctSize = 1 << colorDepth;

  const palette = new Uint8Array(gctSize * 3);
  const map = new Map();
  for (let i = 0; i < maxColors; i++) {
    const key = ranked[i][0];
    const r = (key >> 8) & 0xf8;
    const g = (key >> 3) & 0xf8;
    const b = (key << 3) & 0xf8;
    palette[i * 3] = r;
    palette[i * 3 + 1] = g;
    palette[i * 3 + 2] = b;
    map.set(key, i);
  }

  const indexed = frames.map((rgba) => {
    const out = new Uint8Array(width * height);
    for (let p = 0, i = 0; i < rgba.length; i += 4, p++) {
      const key =
        ((rgba[i] & 0xf8) << 8) | ((rgba[i + 1] & 0xf8) << 3) | (rgba[i + 2] >> 3);
      let ix = map.get(key);
      if (ix === undefined) {
        ix = nearest(palette, maxColors, rgba[i], rgba[i + 1], rgba[i + 2]);
      }
      out[p] = ix;
    }
    return out;
  });

  return { palette, indexed, colorDepth };
}

function nearest(palette, n, r, g, b) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < n; i++) {
    const dr = palette[i * 3] - r;
    const dg = palette[i * 3 + 1] - g;
    const db = palette[i * 3 + 2] - b;
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/// LZW-compress an index stream. Returns [minCodeSize, sub-blocks..., 0].
/// `colorDepth` is the same value stored in the Logical Screen Descriptor.
function lzwEncode(indexStream, colorDepth) {
  const minCodeSize = colorDepth;
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;

  // Output bit stream (LSB first)
  const byteOut = [];
  let cur = 0;
  let curBits = 0;
  let codeSize = minCodeSize + 1;

  const writeCode = (code) => {
    cur |= (code & ((1 << codeSize) - 1)) << curBits;
    curBits += codeSize;
    while (curBits >= 8) {
      byteOut.push(cur & 0xff);
      cur >>= 8;
      curBits -= 8;
    }
  };

  // Dictionary maps "prefixCode,pixel" → newCode
  let dict = new Map();
  let nextCode = eoiCode + 1;

  const clear = () => {
    dict = new Map();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  writeCode(clearCode);
  clear();

  if (indexStream.length === 0) {
    writeCode(eoiCode);
  } else {
    let prefix = indexStream[0];
    for (let i = 1; i < indexStream.length; i++) {
      const k = indexStream[i];
      const key = prefix + "," + k;
      const existing = dict.get(key);
      if (existing !== undefined) {
        prefix = existing;
        continue;
      }
      writeCode(prefix);
      // Add new string to the dictionary if there is room
      if (nextCode < 4096) {
        dict.set(key, nextCode);
        // Increase code size once nextCode would need more bits
        if (nextCode === 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
        nextCode++;
      } else {
        writeCode(clearCode);
        clear();
      }
      prefix = k;
    }
    writeCode(prefix);
    writeCode(eoiCode);
  }
  if (curBits > 0) byteOut.push(cur & 0xff);

  // Pack into GIF data sub-blocks
  const blocks = new Uint8Array(1 + byteOut.length + Math.ceil(byteOut.length / 255) + 1);
  blocks[0] = minCodeSize;
  let o = 1;
  for (let i = 0; i < byteOut.length; ) {
    const n = Math.min(255, byteOut.length - i);
    blocks[o++] = n;
    for (let j = 0; j < n; j++) blocks[o++] = byteOut[i++];
  }
  blocks[o++] = 0;
  return blocks.subarray(0, o);
}
