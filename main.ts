// main.ts — entrypoint for "The Usual Suspect".
//
// Draws the wordless proud-cat crime scene (see scene.ts) with a small
// deterministic SDF rasterizer (see paint.ts) and writes it as a 1024x1024
// PNG to the output directory. No image model, no assets, no randomness:
// every run writes byte-identical output.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { drawScene } from "./scene.ts";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const png = drawScene().toPng();

// The gate accepts at most 1 MiB; fail loudly here rather than ship an
// entry the scorer would mark invalid.
const MAX_BYTES = 1_048_576;
if (png.length > MAX_BYTES) {
  throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB gate`);
}

const target = join(outputDir, "entry.png");
writeFileSync(target, png);
console.log(`wrote ${target} (${png.length} bytes, 1024x1024)`);
