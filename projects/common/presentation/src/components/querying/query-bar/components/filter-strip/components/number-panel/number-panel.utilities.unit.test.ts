import { describe, expect, it } from "vitest";

import { isComparison } from "./number-panel.utilities";

import type { QueryAttribute } from "../../../../query-bar.types";

describe(isComparison, () => {
  const attributes: readonly QueryAttribute[] = [
    {
      continuous: { kind: "number", operators: ["BETWEEN", "EQ"] },
      name: "Hour",
      slug: "hour",
      strips: ["filter"],
    },
    {
      continuous: { kind: "number" },
      name: "Digits",
      slug: "digits",
      strips: ["filter"],
    },
  ];

  it.each([
    ["hour", "BETWEEN", true],
    ["digits", "BETWEEN", false],
    ["digits", "EQ", true],
    ["hour", "IS", false],
  ] as const)("reads %s %s as %s", (field, operator, expected) => {
    expect(isComparison({ field, operator, values: [] }, attributes)).toBe(
      expected,
    );
  });
});
