import { describe, expect, it } from "vitest";

import { collectValues } from "./subject-selection.utilities";

describe(collectValues, () => {
  it("starts a list from the first value", () => {
    expect(collectValues("tarot-card")).toStrictEqual(["tarot-card"]);
  });

  it("splits a comma list, trimming each value and dropping empty ones", () => {
    expect(collectValues(" rune , chakra,,")).toStrictEqual(["rune", "chakra"]);
  });

  it("appends to the values an earlier use of the flag collected", () => {
    expect(collectValues("chakra,rune", ["tarot-card"])).toStrictEqual([
      "tarot-card",
      "chakra",
      "rune",
    ]);
  });
});
