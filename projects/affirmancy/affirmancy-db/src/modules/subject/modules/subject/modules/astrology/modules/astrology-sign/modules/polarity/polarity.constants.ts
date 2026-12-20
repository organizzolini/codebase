import type { SubjectSeed } from "../../../../../../../../subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 2 polarities; Active is Positive, Passive is Negative. */
export const POLARITY_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "➖",
    name: "Negative",
    note: "The passive polarity, which adapts to its environment and turns its energy inward in an indirect, introverted and reactive way.",
    rank: 0,
    symbol: "−",
  },
  {
    emoji: "➕",
    name: "Positive",
    note: "The active polarity, which changes its environment and turns its energy outward in a direct, extroverted and active way.",
    rank: 1,
    symbol: "+",
  },
];
