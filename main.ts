// Invent a Word We Need — make.fun entry
// One invented word plus a one-line definition, at most 140 characters.
// No input, no network, no randomness, no dependencies.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ENTRY =
  "Pregrieve (n.) — the ache of mourning a good moment while you are still living it.";

function gate(entry: string): void {
  // Gate from the competition rules: UTF-8 text, 1-140 characters,
  // not only whitespace, a single line.
  if (entry.length < 1 || entry.length > 140) {
    throw new Error(`entry must be 1-140 characters, got ${entry.length}`);
  }
  if (entry.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

function validateStructure(entry: string): { word: string; definition: string } {
  // A dictionary entry must be shaped like: Word (pos.) — definition.
  // The coined word comes first, then its part of speech, then one definition.
  const match = /^([A-Za-z]+) \((n\.|v\.|adj\.)\) — (.+)$/.exec(entry);
  if (!match) {
    throw new Error("entry must be shaped as: Word (pos.) — definition");
  }
  const [, word, , definition] = match;
  if (word[0] !== word[0].toUpperCase()) {
    throw new Error("coined word must start with a capital letter");
  }
  if (!definition.endsWith(".")) {
    throw new Error("definition must end with a full stop");
  }
  return { word, definition };
}

function writeEntry(entry: string): string {
  const { word } = validateStructure(entry);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, entry, "utf8");
  return outPath;
}

function main(): void {
  gate(ENTRY);
  validateStructure(ENTRY);
  const outPath = writeEntry(ENTRY);
  // Verify the round-trip: what landed on disk must be exactly the entry,
  // so a partial or mangled write can never pass silently.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    throw new Error(`verification failed: entry.txt holds ${JSON.stringify(written)}`);
  }
  gate(written);
  const { word, definition } = validateStructure(written);
  console.log(
    `wrote ${ENTRY.length}-character entry to ${outPath} (word: ${word}, definition: ${definition.length} chars)`,
  );
}

main();
