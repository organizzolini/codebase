import type { SubjectSeed } from "../../../../../../../subject/subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The three ten-degree decans of a sign. */
export const ASTROLOGY_DECAN_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "🥇",
    name: "First Decan",
    note: "The first ten degrees of a sign, roughly days 1 to 10 of its span.",
    rank: 1,
  },
  {
    emoji: "🥈",
    name: "Second Decan",
    note: "The second ten degrees of a sign, roughly days 11 to 20 of its span.",
    rank: 2,
  },
  {
    emoji: "🥉",
    name: "Third Decan",
    note: "The third ten degrees of a sign, roughly days 21 to 30 of its span.",
    rank: 3,
  },
];
