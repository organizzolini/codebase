import { describe, expect, it } from "vitest";

import * as utilities from "./events-api.utilities";

describe("events-api", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
