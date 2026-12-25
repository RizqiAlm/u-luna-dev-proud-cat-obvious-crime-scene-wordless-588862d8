// paint.ts — a tiny deterministic SDF rasterizer plus a PNG encoder.
//
// Every shape is a signed-distance function: negative inside, positive
// outside, magnitude roughly the distance to the edge in pixels. Painting a
// shape walks only its bounding box and turns distance into coverage, which
// gives clean one-pixel anti-aliasing with no supersampling and no random
// numbers anywhere, so two runs produce byte-identical output.

import { deflateSync } from "node:zlib";

export type RGB = [number, number, number];
export type Sdf = (x: number, y: number) => number;

export function hex(code: string): RGB {
  const n = parseInt(code.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export class Canvas {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8ClampedArray;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.pixels = new Uint8ClampedArray(width * height * 4);
  }

  // Fill the whole canvas with one colour.
  fillAll(colour: RGB): void {
    const [r, g, b] = colour;
    for (let i = 0; i < this.pixels.length; i += 4) {
      this.pixels[i] = r;
      this.pixels[i + 1] = g;
      this.pixels[i + 2] = b;
      this.pixels[i + 3] = 255;
    }
  }

  // Paint one SDF shape. `bounds` is [minX, minY, maxX, maxY] in pixels and
  // must contain every pixel the shape can touch; `clip`, when given, is a
  // second SDF and the shape only lands where the clip is inside.
  paint(
    sdf: Sdf,
    colour: RGB,
    bounds: [number, number, number, number],
    alpha = 1,
    clip: Sdf | null = null,
  ): void {
    const x0 = Math.max(0, Math.floor(bounds[0]));
    const y0 = Math.max(0, Math.floor(bounds[1]));
    const x1 = Math.min(this.width - 1, Math.ceil(bounds[2]));
    const y1 = Math.min(this.height - 1, Math.ceil(bounds[3]));
    const [r, g, b] = colour;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdf(x + 0.5, y + 0.5);
        let cover = clamp01(0.5 - d);
        if (cover <= 0) continue;
        if (clip !== null) {
          const cd = clip(x + 0.5, y + 0.5);
          cover *= clamp01(0.5 - cd);
          if (cover <= 0) continue;
        }
        const a = cover * alpha;
        const i = (y * this.width + x) * 4;
        this.pixels[i] = r * a + this.pixels[i] * (1 - a);
        this.pixels[i + 1] = g * a + this.pixels[i + 1] * (1 - a);
        this.pixels[i + 2] = b * a + this.pixels[i + 2] * (1 - a);
        this.pixels[i + 3] = 255;
      }
    }
  }

  // Vertical two-stop gradient over a horizontal band of the canvas.
  gradientBand(yTop: number, yBottom: number, top: RGB, bottom: RGB): void {
    const y0 = Math.max(0, Math.floor(yTop));
    const y1 = Math.min(this.height - 1, Math.ceil(yBottom));
    for (let y = y0; y <= y1; y++) {
      const t = clamp01((y - yTop) / (yBottom - yTop));
      const r = top[0] + (bottom[0] - top[0]) * t;
      const g = top[1] + (bottom[1] - top[1]) * t;
      const b = top[2] + (bottom[2] - top[2]) * t;
      for (let x = 0; x < this.width; x++) {
        const i = (y * this.width + x) * 4;
        this.pixels[i] = r;
        this.pixels[i + 1] = g;
        this.pixels[i + 2] = b;
        this.pixels[i + 3] = 255;
      }
    }
  }

  toPng(): Buffer {
    const raw = Buffer.alloc((this.width * 4 + 1) * this.height);
    for (let y = 0; y < this.height; y++) {
      const rowStart = y * (this.width * 4 + 1);
      raw[rowStart] = 0; // filter: none
      const src = this.pixels.subarray(
        y * this.width * 4,
        (y + 1) * this.width * 4,
      );
      raw.set(src, rowStart + 1);
    }
    const idat = deflateSync(raw, { level: 9 });
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", ihdr(this.width, this.height)),
      chunk("IDAT", idat),
      chunk("IEND", Buffer.alloc(0)),
    ]);
  }
}

function ihdr(width: number, height: number): Buffer {
  const buf = Buffer.alloc(13);
  buf.writeUInt32BE(width, 0);
  buf.writeUInt32BE(height, 4);
  buf[8] = 8; // bit depth
  buf[9] = 6; // colour type: RGBA
  buf[10] = 0; // compression
  buf[11] = 0; // filter
  buf[12] = 0; // interlace
  return buf;
}

const CRC_TABLE = buildCrcTable();

function buildCrcTable(): Int32Array {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, tail]);
}

// ---- SDF primitives -------------------------------------------------------

export function circle(cx: number, cy: number, r: number): Sdf {
  return (x, y) => Math.hypot(x - cx, y - cy) - r;
}

// Ellipse distance, approximated well enough for painting coverage.
export function ellipse(cx: number, cy: number, rx: number, ry: number): Sdf {
  return (x, y) => {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    const k = Math.hypot(dx, dy);
    if (k === 0) return -Math.min(rx, ry);
    // Scale the normalised error back into pixels along the gradient.
    const grad = Math.hypot((x - cx) / (rx * rx), (y - cy) / (ry * ry));
    return (k - 1) / Math.max(grad, 1e-6);
  };
}

export function capsule(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: number,
): Sdf {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const len2 = vx * vx + vy * vy;
  return (x, y) => {
    let t = len2 === 0 ? 0 : ((x - x1) * vx + (y - y1) * vy) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)) - r;
  };
}

// A stroked polyline: distance to the nearest segment, minus half width.
export function stroke(points: Array<[number, number]>, width: number): Sdf {
  const segments: Sdf[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    segments.push(
      capsule(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], width / 2),
    );
  }
  return union(...segments);
}

// Points along a circular arc, for strokes that need to curve.
export function arcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fromDeg: number,
  toDeg: number,
  steps = 24,
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((fromDeg + ((toDeg - fromDeg) * i) / steps) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

export function polygon(points: Array<[number, number]>): Sdf {
  return (x, y) => {
    let dist = Infinity;
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      // Distance to this edge.
      const vx = xj - xi;
      const vy = yj - yi;
      const len2 = vx * vx + vy * vy;
      let t = len2 === 0 ? 0 : ((x - xi) * vx + (y - yi) * vy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const d = Math.hypot(x - (xi + vx * t), y - (yi + vy * t));
      if (d < dist) dist = d;
      // Even-odd crossing test for the sign.
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside ? -dist : dist;
  };
}

export function roundedRect(
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  radius: number,
  angleDeg = 0,
): Sdf {
  const a = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(-a);
  const sin = Math.sin(-a);
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const lx = Math.abs(dx * cos - dy * sin) - (halfW - radius);
    const ly = Math.abs(dx * sin + dy * cos) - (halfH - radius);
    const ox = Math.max(lx, 0);
    const oy = Math.max(ly, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(lx, ly), 0) - radius;
  };
}

export function union(...shapes: Sdf[]): Sdf {
  return (x, y) => {
    let d = Infinity;
    for (const s of shapes) {
      const v = s(x, y);
      if (v < d) d = v;
    }
    return d;
  };
}

export function intersect(a: Sdf, b: Sdf): Sdf {
  return (x, y) => Math.max(a(x, y), b(x, y));
}

// Keep only the part of `shape` above the horizontal line y = cutY
// (smaller y is higher on the canvas).
export function above(shape: Sdf, cutY: number): Sdf {
  return (x, y) => Math.max(shape(x, y), y - cutY);
}

// Keep only the part of `shape` below the horizontal line y = cutY.
export function below(shape: Sdf, cutY: number): Sdf {
  return (x, y) => Math.max(shape(x, y), cutY - y);
}

// A dashed elliptical ring, like a chalk outline drawn in short strokes.
export function dashedEllipseRing(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  width: number,
  dashDeg: number,
  gapDeg: number,
  phaseDeg = 0,
): Sdf {
  const ring = ellipse(cx, cy, rx, ry);
  return (x, y) => {
    const d = Math.abs(ring(x, y)) - width / 2;
    let ang = (Math.atan2((y - cy) / ry, (x - cx) / rx) * 180) / Math.PI;
    ang = (((ang + phaseDeg) % (dashDeg + gapDeg)) + dashDeg + gapDeg) % (dashDeg + gapDeg);
    if (ang <= dashDeg) return d;
    // In a gap: push the distance out so nothing paints, but keep the edge
    // soft by measuring how far into the gap this pixel sits.
    const intoGap = Math.min(ang - dashDeg, dashDeg + gapDeg - ang);
    const arcPx = (intoGap * Math.PI) / 180 * Math.min(rx, ry);
    return Math.max(d, arcPx);
  };
}
