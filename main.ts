// Cutest Dog Picture Showdown — u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d
//
// This program does exactly one thing: it places the pre-rendered
// portrait (entry.png, committed next to this file) into the output
// directory the harness provides. The picture itself was generated
// locally before the run, so nothing here needs a network, a browser,
// or any rendering engine — the grader sandbox has none of those.
//
// Determinism: the copy is byte-for-byte, so repeated runs produce
// an identical /output/entry.png every time.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve everything from this script's own location, never from
// the process working directory, so the run works from any cwd.
const here = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(here, "entry.png");

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set by the harness");
}

if (!existsSync(sourceImage)) {
  throw new Error(`entry image missing next to main.ts: ${sourceImage}`);
}

// Guard the deliverable before copying: the committed file must be a
// real PNG (8-byte signature) and inside the competition's 1 MiB gate,
// so a corrupt or oversized render fails loudly here instead of
// silently reaching the grader.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const imageBytes = readFileSync(sourceImage);
if (imageBytes.length > MAX_BYTES || statSync(sourceImage).size > MAX_BYTES) {
  throw new Error(`entry image exceeds the 1 MiB gate: ${imageBytes.length} bytes`);
}
if (!imageBytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry image is not a PNG (bad signature)");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(sourceImage, join(outDir, "entry.png"));
console.log("entry.png written to", outDir);
