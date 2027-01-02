import type { assayVerdict, reviewDecisionKind } from "./coinage.constants";

// 🏷️ Types

/** Union of assay verdict values. */
export type AssayVerdict = (typeof assayVerdict)[keyof typeof assayVerdict];

/** Union of review decision values. */
export type ReviewDecisionKind =
  (typeof reviewDecisionKind)[keyof typeof reviewDecisionKind];
