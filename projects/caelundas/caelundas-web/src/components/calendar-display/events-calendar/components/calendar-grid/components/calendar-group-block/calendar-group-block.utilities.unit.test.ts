import { describe, expect, it } from "vitest";

import { getOpenBlockMinutes } from "./calendar-group-block.utilities";

describe(getOpenBlockMinutes, () => {
  it("grows with the rows of cards, as many as fit across the view", () => {
    expect(getOpenBlockMinutes(1, "week")).toBeLessThan(
      getOpenBlockMinutes(4, "week"),
    );
    expect(getOpenBlockMinutes(4, "day")).toBe(getOpenBlockMinutes(1, "day"));
  });

  it("stops at the cap", () => {
    expect(getOpenBlockMinutes(1000, "week")).toBe(600);
  });
});
