import { readFileSync } from "node:fs";

import type { TagSlug } from "../src/modules/classify/classify.types";

/** Each OEIS-backed tag with its fixture, relative to the classify fixtures folder. */
export const FIXTURE_TAGS: [TagSlug, string][] = [
  ["prime", "abundance/a000040.txt"],
  ["deficient", "abundance/a005100.txt"],
  ["perfect", "abundance/a000396.txt"],
  ["abundant", "abundance/a005101.txt"],
  ["primitive-abundant", "abundance/a071395.txt"],
  ["weird", "abundance/a006037.txt"],
  ["semi-perfect", "abundance/a005835.txt"],
  ["near-perfect", "perfection/a181595.txt"],
  ["multi-perfect", "perfection/a007691.txt"],
  ["tri-perfect", "perfection/a005820.txt"],
  ["quad-perfect", "perfection/a027687.txt"],
  ["hemi-perfect", "perfection/a159907.txt"],
  ["almost-perfect", "perfection/a000079.txt"],
  ["unitary-perfect", "perfection/a002827.txt"],
  ["harmonic", "perfection/a001599.txt"],
  ["highly-composite", "records/a002182.txt"],
  ["superabundant", "records/a004394.txt"],
  ["colossally-abundant", "records/a004490.txt"],
  ["untouchable", "records/a005114.txt"],
  ["quasi-untouchable", "records/a048995.txt"],
];

/** Reads the OEIS values of a fixture, skipping its header. */
export function readValues(fixture: string): number[] {
  return readFileSync(
    new URL(`../src/modules/classify/fixtures/${fixture}`, import.meta.url),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) => line.split(" ").map(Number));
}
