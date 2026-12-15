import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("@conformetry/interface", () => {
  it("exports the service module components", () => {
    expect(Object.keys(core)).toStrictEqual([
      "DEFAULT_ERROR_WEIGHT",
      "PERFECT_SCORE",
      "ConformetryInterfaceModule",
      "ConformetryInterfaceService",
    ]);
  });
});
