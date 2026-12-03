import { describe, expect, it } from "vitest";

import * as utilities from "./manual.utilities";

describe("manual", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
