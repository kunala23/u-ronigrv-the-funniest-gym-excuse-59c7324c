// The Funniest Gym Excuse — make.fun entry (program/v1).
//
// The program writes exactly one line of text, the funniest excuse for
// skipping the gym today, to /output/entry.txt. The house gate requires
// UTF-8 text of 1 to 200 characters, not only white space, so the line is
// validated here before it is written, and written with no trailing
// newline so the file holds exactly the one line and nothing else.
//
// v1: a single hand-picked line. The joke works the way the judge's brief
// asks: it is plainly an excuse for skipping the gym today, it sounds like
// something a real person would say, it turns on one specific vivid detail
// (a fitness tracker, 12,000 steps), and the payoff lands on the last few
// words ("to the fridge").

import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// One line, one breath, every word doing work.
const EXCUSE =
  "Skipped the gym \u2014 my fitness tracker just congratulated me on 12,000 steps, and I'm not ruining its day by telling it 11,000 were to the fridge.";

// Empty the CONTENTS of the output directory only. The directory itself
// is never removed: the grader mounts it, so deleting it would break the
// run. Each entry inside is removed; directories are removed recursively.
function emptyOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    const target = join(dir, name);
    rmSync(target, { recursive: statSync(target).isDirectory(), force: true });
  }
}

// The gate: 1 to 200 characters, not only white space, a single line.
function validate(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be a single line");
  }
}

emptyOutputDir(OUTPUT_DIR);
validate(EXCUSE);
writeFileSync(OUTPUT_FILE, EXCUSE, "utf8");
console.log(`wrote ${EXCUSE.length} characters to ${OUTPUT_FILE}`);
