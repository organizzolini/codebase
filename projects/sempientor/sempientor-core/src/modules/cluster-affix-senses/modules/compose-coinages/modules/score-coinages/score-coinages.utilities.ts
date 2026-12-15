import { SCORE_WEIGHTS } from "./score-coinages.constants";

import type { ScoreComponents } from "./score-coinages.types";

// 🌎 Public Functions

/** A count as a share of its saturation: zero for none, one at the saturation and above, rising by log between. */
export function saturating(count: number, saturation: number): number {
  return clamp(Math.log(1 + Math.max(0, count)) / Math.log(1 + saturation));
}

/** The weighted sum of the components, from zero to one. */
export function weightedScore(components: ScoreComponents): number {
  return clamp(
    SCORE_WEIGHTS.familiarity * components.familiarity +
      SCORE_WEIGHTS.judge * components.judge +
      SCORE_WEIGHTS.productivity * components.productivity +
      SCORE_WEIGHTS.typicality * components.typicality,
  );
}

// 🔏 Private Functions

/** The value held within zero and one. */
function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}
