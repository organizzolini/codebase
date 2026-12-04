import { describe, expect, it } from "vitest";

import * as utilities from "./presets.utilities";

describe("presets", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
