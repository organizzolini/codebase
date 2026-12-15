import { ASSAY_PHASES } from "./assay-survey.constants";

import type { AssayState } from "./assay-survey.types";
import type { BatchResult } from "@codebase/inference";

// 🌎 Public Functions

/** The state moved to the phase after its own, with no cursor and nothing yet processed in it. */
export function advance(state: AssayState): BatchResult<AssayState> {
  const next =
    ASSAY_PHASES[ASSAY_PHASES.indexOf(state.phase) + 1] ?? state.phase;

  return { cursor: null, phase: next, processed: state.processed };
}

/** The readings the invocation may still process, unlimited when it has no budget. */
export function remainingOf(state: AssayState): number {
  return state.budget ?? Number.POSITIVE_INFINITY;
}

// 🔏 Private Functions
