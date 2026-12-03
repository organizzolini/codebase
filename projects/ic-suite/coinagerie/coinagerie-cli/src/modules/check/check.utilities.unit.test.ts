import { describe, expect, it } from "vitest";

import * as utilities from "./check.utilities";

describe("check", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
