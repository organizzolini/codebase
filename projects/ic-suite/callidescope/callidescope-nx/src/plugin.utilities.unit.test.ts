import { describe, expect, it } from "vitest";

import * as utilities from "./plugin.utilities";

describe("plugin", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
