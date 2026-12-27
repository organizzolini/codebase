import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { QueryFilterRule } from "../../../../../../../../query-bar.types";
import { useMoveMenu } from "./use-move-menu";

const { listTextOperators, toRangeBounds, toRangeRule, toWithEither } =
  renderHook(() => useMoveMenu()).result.current;

/** A rule named by its field, an alternative when it has a group. */
function rule(name: string): QueryFilterRule {
  const [field = "", either] = name.split("/");

  return {
    ...(either === undefined ? {} : { either }),
    field,
    operator: "CONTAINS",
    values: ["a"],
  };
}

describe("move menu utilities", () => {
  describe(listTextOperators, () => {
    it("leaves IS to the filters of an attribute that has them", () => {
      expect(
        listTextOperators({
          continuous: { kind: "text", operators: ["IS", "CONTAINS"] },
          discrete: {},
          name: "Parity",
          slug: "parity",
          strips: ["filter"],
        }),
      ).toStrictEqual(["CONTAINS"]);
    });
  });

  describe(toWithEither, () => {
    it.each([
      ["a b/x c/x", 1, "a d c/x", "a d/x c/x"],
      ["a b/x c/x", 1, "a b/x d c/x", "a b/x d/x c/x"],
      ["a b/x c/x", 1, "a c/x", "a c/x"],
      ["a b/x", 0, "d b/x", "d b/x"],
    ])("in %s, writing at %i %s gives %s", (before, index, next, after) => {
      const toRules = (names: string): QueryFilterRule[] =>
        names.split(" ").map((name) => rule(name));

      expect(toWithEither(toRules(before), index, toRules(next))).toStrictEqual(
        toRules(after),
      );
    });
  });

  describe(toRangeRule, () => {
    it.each([
      [{ end: 5, start: 3 }, undefined],
      [{ end: 5, outside: true, start: 3 }, true],
      [{ outside: true, start: 3 }, true],
      [{}, undefined],
    ])("writes %j, and reads the same bounds back", (bounds, negated) => {
      const rule = toRangeRule("digits", bounds);

      expect(rule.negated).toBe(negated);
      expect(toRangeBounds(rule)).toStrictEqual(bounds);
    });
  });
});
