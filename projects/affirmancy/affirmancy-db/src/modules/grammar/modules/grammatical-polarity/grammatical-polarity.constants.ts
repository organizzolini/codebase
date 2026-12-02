import type { GrammaticalAxisSeed } from "../../grammar.types";

/** The 2 grammatical polarity values, exported from `grammars.py`. */
export const GRAMMATICAL_POLARITY_SEEDS: readonly GrammaticalAxisSeed[] = [
  {
    description: "Do not include any negation words ('not', 'never', 'no').",
    examples: [
      "I am {adjective}...",
      "I {verb} myself...",
      "I {verb} {noun}...",
      "I {verb} {noun} within...",
      "I {verb} with {noun}...",
      "I {verb} {noun} into my {noun}...",
    ],
    name: "POSITIVE",
  },
  {
    description:
      "Include negation using 'not', 'never', 'no longer', or 'without'. Compound predicates that combine a negation with a positive clause are VALID (e.g., 'I am not stagnant but flow with abundance', 'I am not fearful but trust fully'). The presence of a positive second clause does NOT make the affirmation fail the NEGATIVE requirement as long as the negation word is present.",
    examples: [
      "I am not {adjective}...",
      "I never {verb}...",
      "I am no longer {verb-past}...",
      "I do not {verb} in {noun}...",
      "I refuse to be {adjective}...",
      "Without {noun}, I am still {adjective}...",
    ],
    name: "NEGATIVE",
  },
];
