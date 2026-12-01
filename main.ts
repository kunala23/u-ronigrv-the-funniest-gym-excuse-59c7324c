// The Funniest Gym Excuse — make.fun entry (program/v1).
//
// The program writes exactly one line of text, the funniest excuse for
// skipping the gym today, to /output/entry.txt. The house gate requires
// UTF-8 text of 1 to 200 characters, not only white space, so the chosen
// line is validated here before it is written, and written with no trailing
// newline so the file holds exactly the one line and nothing else.
//
// v2 (revision of v1): v1 hard-coded a single line. v2 keeps that line as
// one candidate among six originals and picks the winner with a
// deterministic scorer that encodes the judge's own published brief,
// most important first:
//   1. Plainly a one-line excuse for skipping the gym today — a hard
//      filter: the line must name the gym/workout and a reason to skip.
//   2. Bigger laugh, turn the reader does not see coming, payoff on the
//      last few words — bonus when the final clause introduces a concrete
//      noun that appears nowhere earlier in the line.
//   3. Sounds like a real person would say it — a penalty for the clichés
//      every gym excuse reuses ("tired", "lazy", "too busy", ...).
//   4. One specific, vivid detail — bonus for a number and for distinct
//      concrete nouns (tracker, fridge, bus, couch, ...).
//   5. One breath, every word doing work — bonus for 70-170 characters.
// Ties break toward the shorter line, then the earlier candidate, so the
// choice is the same on every run. The full score table is printed so the
// selection can be audited from the run log alone.

import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Six original candidate excuses, all written for this entry. None is
// copied from anywhere: each is a fresh one-liner built around one
// specific, vivid detail and a payoff in its last few words.
const CANDIDATES: string[] = [
  "Skipped the gym \u2014 my fitness tracker just congratulated me on 12,000 steps, and I'm not ruining its day by telling it 11,000 were to the fridge.",
  "I was halfway to the gym when my knees filed a formal complaint about yesterday's one-trip grocery carry.",
  "Can't work out today \u2014 my dog sat on my gym shoes and looked at me like leaving would be a betrayal, and I fold under that kind of pressure.",
  "My trainer said rest days matter, so today I'm resting so professionally the couch asked me to slow down.",
  "I tried to leave for the gym, but my bed negotiated a hostage deal and the ransom was just one more nap.",
  "Skipping the gym \u2014 I already did cardio today sprinting for the bus, and the bus won, so I'm respecting the result.",
];

// Concrete nouns that make a detail specific and vivid rather than vague.
const CONCRETE_NOUNS = [
  "tracker", "fridge", "bus", "couch", "groceries", "grocery", "knees",
  "dog", "bed", "shoes", "nap", "steps", "membership", "treadmill",
];

// The clichés every gym excuse reuses; a line leaning on one is a line
// anyone could have written.
const CLICHES = [
  "tired", "lazy", "too busy", "busy", "sick", "exhausted",
  "don't feel like", "didn't feel like", "no energy", "no motivation",
];

function words(line: string): string[] {
  return line.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/);
}

// Hard filter, criterion 1: names the gym/workout AND a reason to skip.
// The skip side covers the ways people actually phrase it: naming the
// skip outright, saying they cannot go, resting instead, turning back
// halfway there, or having "already done cardio" somewhere else.
function isGymExcuse(line: string): boolean {
  const lower = line.toLowerCase();
  const namesGym =
    lower.includes("gym") || lower.includes("work out") ||
    lower.includes("workout") || lower.includes("trainer");
  const skips =
    lower.includes("skipped") || lower.includes("skipping") ||
    lower.includes("can't") || lower.includes("couldn't") ||
    lower.includes("not going") || lower.includes("not ruining") ||
    lower.includes("resting") || lower.includes("tried to leave") ||
    lower.includes("halfway") || lower.includes("already did cardio");
  return namesGym && skips;
}

// Deterministic score from the judge's brief, most important first.
function score(line: string): number {
  let points = 0;
  const ws = words(line);
  const lower = line.toLowerCase();

  // Criterion 4: a number is the most specific detail of all.
  if (/\d/.test(line)) points += 3;

  // Criterion 4: distinct concrete nouns, capped so one list cannot win alone.
  const nouns = new Set(CONCRETE_NOUNS.filter((n) => ws.includes(n)));
  points += Math.min(nouns.size * 2, 6);

  // Criterion 2: the payoff lands on the last few words — the final
  // clause introduces a concrete noun seen nowhere earlier in the line.
  const tail = ws.slice(-6);
  const head = new Set(ws.slice(0, -6));
  if (tail.some((w) => CONCRETE_NOUNS.includes(w) && !head.has(w))) points += 3;

  // Criterion 3: clichés cost the line; a real-sounding excuse earns its
  // laugh from its detail, not from "I'm tired".
  for (const cliche of CLICHES) {
    if (lower.includes(cliche)) points -= 4;
  }

  // Criterion 5: one breath — 70 to 170 characters keeps every word working.
  if (line.length >= 70 && line.length <= 170) points += 2;

  return points;
}

function pick(candidates: string[]): { line: string; table: string } {
  const eligible = candidates.filter(isGymExcuse);
  if (eligible.length === 0) throw new Error("no candidate is a gym excuse");
  const scored = eligible.map((line) => ({ line, points: score(line) }));
  // Highest score wins; ties break to the shorter line, then the earlier
  // candidate — fully deterministic, same winner on every run.
  scored.sort((a, b) => b.points - a.points || a.line.length - b.line.length);
  const table = scored.map((s) => `${String(s.points).padStart(3)}  ${s.line}`).join("\n");
  return { line: scored[0].line, table };
}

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

const { line, table } = pick(CANDIDATES);
console.log("candidate scores (best first):\n" + table);
emptyOutputDir(OUTPUT_DIR);
validate(line);
writeFileSync(OUTPUT_FILE, line, "utf8");
console.log(`wrote ${line.length} characters to ${OUTPUT_FILE}`);
