import { describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";

import {
  checkFilter,
  checkHeading,
  checkLevel,
} from "./numbers-check.utilities";

/** A leaf picking a tag below a branch. */
function picking(
  field: string,
  value: string,
): Parameters<typeof checkFilter>[0] {
  return {
    condition: { field, operator: ConditionOperator.IS, values: [value] },
  };
}

describe("numbers check utilities", () => {
  describe(checkFilter, () => {
    it("refuses the first fault of a tree, in the order written", () => {
      expect(() => {
        checkFilter({
          and: [
            picking("abundance", "deficient"),
            { not: picking("abundant-type", "even") },
            picking("weight", "light"),
          ],
        });
      }).toThrow("No filter is named abundant-type/even.");
    });
  });

  describe(checkHeading, () => {
    it("reads a heading's group and slug", () => {
      expect(() => {
        checkHeading("abundant-type/weird");
      }).not.toThrow();
      expect(() => {
        checkHeading("number-tens/1-9");
      }).toThrow("No group is named number-tens.");
    });
  });

  describe(checkLevel, () => {
    it.each(["primality", "divisor-count-by-10"])("groups by %s", (level) => {
      expect(() => {
        checkLevel(level);
      }).not.toThrow();
    });
  });
});
