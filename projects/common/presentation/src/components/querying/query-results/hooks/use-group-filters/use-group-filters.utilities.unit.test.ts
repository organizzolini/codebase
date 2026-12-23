import { describe, expect, it } from "vitest";

import { reduceGroupFilters } from "./use-group-filters.utilities";

const FAILED = { failures: { color: new Error("Down.") }, filters: {} };

describe(reduceGroupFilters, () => {
  it("forgets a group's failure as it is asked again", () => {
    expect(reduceGroupFilters(FAILED, { group: "color" })).toStrictEqual({
      failures: {},
      filters: {},
    });
  });

  it("keeps the options a group gave", () => {
    const options = [{ name: "Red", slug: "red" }];

    expect(
      reduceGroupFilters(FAILED, { group: "color", options }),
    ).toStrictEqual({ failures: {}, filters: { color: options } });
  });

  it("keeps what a group's read threw, as an error", () => {
    expect(
      reduceGroupFilters(FAILED, { group: "shape", thrown: "Gone." }).failures,
    ).toStrictEqual({
      color: FAILED.failures.color,
      shape: new Error("Gone."),
    });
  });
});
