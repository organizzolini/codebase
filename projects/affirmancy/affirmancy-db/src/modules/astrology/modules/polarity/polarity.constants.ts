import type { SubjectSeed } from "../../../subject/subject.types";

/** The 2 polarities; Active is Positive, Passive is Negative. */
export const POLARITY_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "➖",
    name: "Negative",
    note: "Adapts to environment, focuses energy inward, indirect, introverted, reactive",
    rank: 0,
  },
  {
    emoji: "➕",
    name: "Positive",
    note: "Changes one’s environment, focuses energy outward, direct, extroverted, active",
    rank: 1,
  },
];
