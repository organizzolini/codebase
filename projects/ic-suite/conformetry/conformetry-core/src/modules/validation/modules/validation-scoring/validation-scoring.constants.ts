import type { ConformetryDifferenceType } from "@conformetry/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Default score when unset: a perfect match, keeping runs strict. */
export const DEFAULT_THRESHOLD = 1;

/** Score key of instance path and template name, joined by NUL. */
export const SCORE_KEY_SEPARATOR = "\u0000";

/** Findings that fail an instance whatever its score, being unverified. */
export const FAILING_DIFFERENCE_TYPES: ReadonlySet<ConformetryDifferenceType> =
  new Set(["placeholder", "unchecked"]);
