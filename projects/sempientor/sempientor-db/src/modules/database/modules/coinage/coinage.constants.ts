// 🔐 Private Constants

// 🔑 Public Constants

/** The judge's finding on a coinage's meaning; null means not judged. */
export const assayVerdict = {
  failed: "failed",
  passed: "passed",
} as const;

/** The assay verdicts, as the enum column lists them. */
export const assayVerdicts = Object.values(assayVerdict);

/** What a person decided about a coinage; pending is not recorded. */
export const reviewDecisionKind = {
  approved: "approved",
  rejected: "rejected",
} as const;

/** The review decisions, as the enum column lists them. */
export const reviewDecisionKinds = Object.values(reviewDecisionKind);
