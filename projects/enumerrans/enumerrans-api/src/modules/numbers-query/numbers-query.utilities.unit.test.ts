import { describe, expect, it } from "vitest";

import { directionOf } from "./numbers-query.utilities";

describe(directionOf, () => {
  it.each([
    ["ascending", "asc"],
    ["descending", "desc"],
  ] as const)("writes %s as %s", (order, direction) => {
    expect(directionOf({ order })).toBe(direction);
  });
});
