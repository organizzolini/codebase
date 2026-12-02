import type { SubjectSeed } from "../subject/subject.types";

/** The 2 polarities; the workbook's Active is Positive and its Passive is Negative. */
export const POLARITY_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "➖",
    meaning:
      "Adapts to environment, focuses energy inward, indirect, introverted, reactive",
    name: "Negative",
    order: 0,
    slug: "negative",
  },
  {
    emoji: "➕",
    meaning:
      "Changes one’s environment, focuses energy outward, direct, extroverted, active",
    name: "Positive",
    order: 1,
    slug: "positive",
  },
];
