// One Word From Your Ex — make.fun bounty u-brave-eagle-12-one-word-from-your-ex-cfd97ba2
// Writes exactly one word, the word the entrant's ex would use to describe them,
// to <MAKEFUN_OUTPUT_DIR>/entry.txt. No randomness, no timestamps, no network.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = "Almost";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate self-checks (mirrors the sealed scorer): 1-24 characters, not only
// whitespace, a single word with no spaces or newlines.
if (ENTRY.length < 1 || ENTRY.length > 24) {
  fail(`entry is ${ENTRY.length} characters, outside the 1-24 gate`);
}
if (ENTRY.trim().length === 0) {
  fail("entry is only whitespace");
}
if (/\s/.test(ENTRY)) {
  fail("entry must be a single word with no spaces or newlines");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const outPath = join(outputDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read back and verify byte-for-byte using Buffers, so no encoding
// normalization or newline translation can hide a difference.
const expectedBytes = Buffer.from(ENTRY, "utf8");
const writtenBytes = readFileSync(outPath);
if (writtenBytes.length !== expectedBytes.length) {
  fail(
    `read-back mismatch: entry.txt is ${writtenBytes.length} bytes, expected ${expectedBytes.length}`,
  );
}
if (!writtenBytes.equals(expectedBytes)) {
  fail("read-back mismatch: entry.txt bytes do not match the expected text");
}
if (writtenBytes.includes(0x0a) || writtenBytes.includes(0x0d)) {
  fail("read-back mismatch: entry.txt must not contain a newline");
}

console.log(`wrote ${outPath} (${ENTRY.length} characters)`);
