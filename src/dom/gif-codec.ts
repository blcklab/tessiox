/** Small dependency-free GIF89a reader, used only for opted-in playback controls.
 * Limits are deliberate: untrusted images must not exhaust the browser's memory.
 */
export interface GifFrame {
  readonly pixels: Uint8ClampedArray;
  readonly delayMs: number;
}
export interface DecodedGif {
  readonly width: number;
  readonly height: number;
  readonly frames: readonly GifFrame[];
}

const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_TOTAL_PIXELS = 5_000_000; // sum of complete frame buffers
const MAX_FRAMES = 150;

class Reader {
  index = 0;
  constructor(readonly bytes: Uint8Array) {}
  u8(): number { if (this.index >= this.bytes.length) throw Error('Truncated GIF'); return this.bytes[this.index++]!; }
  u16(): number { return this.u8() | (this.u8() << 8); }
  take(n: number): Uint8Array {
    if (n < 0 || this.index + n > this.bytes.length) throw Error('Truncated GIF data');
    const result = this.bytes.subarray(this.index, this.index + n); this.index += n; return result;
  }
  blocks(): Uint8Array {
    const pieces: Uint8Array[] = []; let length = 0;
    while (true) {
      const size = this.u8(); if (!size) break;
      pieces.push(this.take(size)); length += size;
      if (length > MAX_FILE_BYTES) throw Error('Oversized GIF block');
    }
    const bytes = new Uint8Array(length); let offset = 0;
    for (const piece of pieces) { bytes.set(piece, offset); offset += piece.length; }
    return bytes;
  }
}

function unpackLZW(compressed: Uint8Array, minimum: number, count: number): Uint8Array {
  if (minimum < 2 || minimum > 8) throw Error('Invalid GIF LZW size');
  const clear = 1 << minimum, end = clear + 1;
  const prefixes = new Int16Array(4096), suffixes = new Uint8Array(4096), stack = new Uint8Array(4097);
  const output = new Uint8Array(count);
  let codeSize = minimum + 1, nextCode = end + 1, bit = 0, previous = -1, first = 0, written = 0;
  const next = (): number => {
    if (bit + codeSize > compressed.length * 8) return -1;
    let code = 0;
    for (let i = 0; i < codeSize; i++) {
      const absolute = bit + i;
      code |= ((compressed[absolute >> 3]! >> (absolute & 7)) & 1) << i;
    }
    bit += codeSize;
    return code;
  };
  while (written < count) {
    let code = next(); if (code < 0 || code === end) break;
    if (code === clear) { codeSize = minimum + 1; nextCode = end + 1; previous = -1; continue; }
    const inputCode = code;
    let stackSize = 0;
    if (code >= nextCode) {
      if (code !== nextCode || previous < 0) throw Error('Invalid GIF LZW sequence');
      stack[stackSize++] = first;
      code = previous;
    }
    let hops = 0;
    while (code >= clear) {
      if (code >= nextCode || ++hops > 4096) throw Error('Invalid GIF LZW dictionary');
      stack[stackSize++] = suffixes[code]!;
      code = prefixes[code]!;
    }
    first = code;
    stack[stackSize++] = first;
    while (stackSize && written < count) output[written++] = stack[--stackSize]!;
    if (previous >= 0 && nextCode < 4096) {
      prefixes[nextCode] = previous; suffixes[nextCode] = first; nextCode++;
      if (nextCode === (1 << codeSize) && codeSize < 12) codeSize++;
    }
    previous = inputCode;
  }
  if (written !== count) throw Error('Incomplete GIF pixel data');
  return output;
}

export function decodeGif(bytes: Uint8Array): DecodedGif {
  if (bytes.length > MAX_FILE_BYTES) throw Error('GIF exceeds 12 MiB limit');
  const r = new Reader(bytes);
  const signature = new TextDecoder().decode(r.take(6));
  if (signature !== 'GIF89a' && signature !== 'GIF87a') throw Error('Not a GIF');
  const width = r.u16(), height = r.u16(), packed = r.u8();
  r.u8(); r.u8(); // background index, pixel aspect ratio
  if (!width || !height || width * height > MAX_TOTAL_PIXELS) throw Error('Invalid or oversized GIF dimensions');
  const palette = (packed & 0x80) ? r.take(3 * (1 << ((packed & 7) + 1))) : undefined;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const frames: GifFrame[] = [];
  let disposal = 0, transparent = -1, delayMs = 100;
  let previousDisposal = 0, previousRect = { x: 0, y: 0, w: 0, h: 0 };
  let previousBackup: Uint8ClampedArray | undefined;
  while (r.index < bytes.length) {
    const block = r.u8();
    if (block === 0x3b) break;
    if (block === 0x21) {
      const label = r.u8();
      if (label === 0xf9) {
        if (r.u8() !== 4) throw Error('Invalid GIF control block');
        const flags = r.u8();
        disposal = (flags >> 2) & 7;
        delayMs = Math.max(20, r.u16() * 10);
        const index = r.u8(); transparent = flags & 1 ? index : -1;
        if (r.u8() !== 0) throw Error('Invalid GIF terminator');
      } else { r.blocks(); }
      continue;
    }
    if (block !== 0x2c) throw Error('Unsupported GIF block');
    const x = r.u16(), y = r.u16(), w = r.u16(), h = r.u16(), flags = r.u8();
    if (!w || !h || x + w > width || y + h > height) throw Error('GIF frame exceeds canvas');
    const colors = flags & 0x80 ? r.take(3 * (1 << ((flags & 7) + 1))) : palette;
    if (!colors) throw Error('GIF missing color table');
    const minLzw = r.u8();
    const indices = unpackLZW(r.blocks(), minLzw, w * h);
    if (previousDisposal === 2) {
      for (let yy = previousRect.y; yy < previousRect.y + previousRect.h; yy++) {
        pixels.fill(0, (yy * width + previousRect.x) * 4, (yy * width + previousRect.x + previousRect.w) * 4);
      }
    } else if (previousDisposal === 3 && previousBackup) pixels.set(previousBackup);
    const backup = disposal === 3 ? pixels.slice() : undefined;
    let index = 0;
    const rows: number[] = [];
    if (flags & 0x40) {
      for (const [start, step] of [[0, 8], [4, 8], [2, 4], [1, 2]] as const) {
        for (let row = start; row < h; row += step) rows.push(row);
      }
    } else for (let row = 0; row < h; row++) rows.push(row);
    for (const row of rows) for (let col = 0; col < w; col++) {
      const color = indices[index++]!;
      if (color === transparent) continue;
      const paletteOffset = color * 3;
      if (paletteOffset + 3 > colors.length) throw Error('GIF color index out of bounds');
      const targetOffset = ((y + row) * width + x + col) * 4;
      pixels[targetOffset] = colors[paletteOffset]!;
      pixels[targetOffset + 1] = colors[paletteOffset + 1]!;
      pixels[targetOffset + 2] = colors[paletteOffset + 2]!;
      pixels[targetOffset + 3] = 255;
    }
    if (frames.length >= MAX_FRAMES || (frames.length + 1) * width * height > MAX_TOTAL_PIXELS) throw Error('GIF exceeds playback limits');
    frames.push({ pixels: pixels.slice(), delayMs });
    previousDisposal = disposal; previousRect = { x, y, w, h }; previousBackup = backup;
    disposal = 0; transparent = -1; delayMs = 100;
  }
  if (!frames.length) throw Error("GIF has no image frames");
  return { width, height, frames };
}
