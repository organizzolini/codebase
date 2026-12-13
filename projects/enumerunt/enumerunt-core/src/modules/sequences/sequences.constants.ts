import type { TagSlug } from "../classify/classify.types";
import type { SequenceCaps, SequenceKind } from "./sequences.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Caps measured over 1 to 10,000; see the integration test. */
export const DEFAULT_SEQUENCE_CAPS: SequenceCaps = {
  maxSteps: 1000,
  maxValue: 1_000_000_000_000n,
};

/** The cycle tag by kind, whether it holds n, and its length. */
export const CYCLE_TAGS: Record<
  SequenceKind,
  Record<"holdsN" | "missesN", Record<"longer" | "one" | "two", TagSlug>>
> = {
  aliquot: {
    holdsN: { longer: "sociable", one: "perfect", two: "amicable" },
    missesN: {
      longer: "socially-aspiring",
      one: "aspiring",
      two: "socially-aspiring",
    },
  },
  "quasi-aliquot": {
    holdsN: {
      longer: "quasi-sociable",
      one: "quasi-perfect",
      two: "betrothed",
    },
    missesN: {
      longer: "quasi-socially-aspiring",
      one: "quasi-aspiring",
      two: "quasi-socially-aspiring",
    },
  },
};
