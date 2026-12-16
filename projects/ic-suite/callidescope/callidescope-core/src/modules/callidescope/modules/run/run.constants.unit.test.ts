import { describe, expect, it } from "vitest";

import { joinUnresolvedDescriptions } from "./run.constants";

describe(joinUnresolvedDescriptions, () => {
  it("numbers several problems so each stays distinct", () => {
    expect(joinUnresolvedDescriptions(["first.", "second."])).toBe(
      "2 declared entry points did not resolve. (1) first. (2) second.",
    );
  });

  it("leaves a lone problem unnumbered", () => {
    expect(joinUnresolvedDescriptions(["only."])).toBe("only.");
  });
});
