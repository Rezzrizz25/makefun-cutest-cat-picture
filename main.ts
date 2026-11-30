// Entry for make.fun bounty u-mfnakmal-cutest-cat-picture-showdown-f9f5e429.
// A tiny ginger kitten, caught mid-yawn, wedged snugly in a cardboard box.
// The picture (cat.png, drawn for this entry) is emitted as /output/entry.png.
// SPDX-License-Identifier: MIT
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = join(dirname(fileURLToPath(import.meta.url)), "cat.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const target = join(outDir, "entry.png");

const bytes = readFileSync(SOURCE);

// Gate: the file must be a whole PNG.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("cat.png is not a PNG file");
}
// Gate: at most 1 MiB.
if (bytes.length > 1048576) {
  throw new Error(`cat.png is ${bytes.length} bytes; gate allows at most 1048576`);
}
// Gate: at most 1024 by 1024 pixels. Read width/height from the PNG IHDR
// chunk (bytes 16-23, big-endian) instead of trusting the filename.
if (bytes.length < 24 || bytes.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("cat.png has no IHDR chunk; not a whole PNG");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`cat.png is ${width}x${height}; gate allows at most 1024x1024`);
}
console.log(`source picture: ${width}x${height} PNG, ${bytes.length} bytes`);

mkdirSync(outDir, { recursive: true });
copyFileSync(SOURCE, target);
// Read the emitted file back: it must be byte-identical to the source,
// otherwise the judge would see a different (or truncated) picture.
const emitted = readFileSync(target);
if (!emitted.equals(bytes)) {
  throw new Error("entry.png does not match cat.png after writing");
}
if (emitted.readUInt32BE(16) !== width || emitted.readUInt32BE(20) !== height) {
  throw new Error("entry.png dimensions changed after writing");
}
console.log(`wrote ${emitted.length}-byte cat picture to ${target}`);
