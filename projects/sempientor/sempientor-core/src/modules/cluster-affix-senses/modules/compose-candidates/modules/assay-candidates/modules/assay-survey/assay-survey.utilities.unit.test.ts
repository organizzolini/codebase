import { describe, expect, it } from "vitest";

import { advance, remainingOf } from "./assay-survey.utilities";

import type { AssayState } from "./assay-survey.types";

/** A state in a phase with a budget. */
function stateIn(
  phase: AssayState["phase"],
  budget: null | number,
): AssayState {
  return { budget, cursor: "last", phase, processed: 3, unrated: [] };
}

describe("assay survey utilities", () => {
  describe(advance, () => {
    it("moves each phase to the next with no cursor and the count kept", () => {
      expect(advance(stateIn("embed", null))).toStrictEqual({
        cursor: null,
        phase: "nearest",
        processed: 3,
      });
      expect(advance(stateIn("nearest", null)).phase).toBe("judge");
    });

    it("stays in the last phase", () => {
      expect(advance(stateIn("judge", null)).phase).toBe("judge");
    });
  });

  describe(remainingOf, () => {
    it("is the budget, or unlimited without one", () => {
      expect(remainingOf(stateIn("embed", 4))).toBe(4);
      expect(remainingOf(stateIn("embed", null))).toBe(
        Number.POSITIVE_INFINITY,
      );
    });
  });
});
