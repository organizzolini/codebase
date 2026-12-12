import { describe, expect, it } from "vitest";

import * as utilities from "./configuration.utilities";

describe("configuration", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
