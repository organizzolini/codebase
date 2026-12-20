import { describe, expect, it } from "vitest";

import { ProbeExpressionError } from "../probe-points/probe-points.constants";

import { parseAxis } from "./place-axes.utilities";

describe(parseAxis, () => {
  it("reads a name and two probe expressions", () => {
    expect(parseAxis("size=big#adj#0 vs small#adj#0")).toStrictEqual({
      name: "size",
      negative: [{ sense: "small#adj#0", weight: 1 }],
      positive: [{ sense: "big#adj#0", weight: 1 }],
    });
    expect(parseAxis("age=a + 2*b vs c - d")).toStrictEqual({
      name: "age",
      negative: [
        { sense: "c", weight: 1 },
        { sense: "d", weight: -1 },
      ],
      positive: [
        { sense: "a", weight: 1 },
        { sense: "b", weight: 2 },
      ],
    });
  });

  it("refuses a missing name, a missing pole or a missing divider", () => {
    for (const text of [
      "a vs b",
      "=a vs b",
      "x=a b",
      "x=a",
      "x=a vs",
      "x=vs b",
    ]) {
      expect(() => parseAxis(text)).toThrow(ProbeExpressionError);
    }
  });
});
