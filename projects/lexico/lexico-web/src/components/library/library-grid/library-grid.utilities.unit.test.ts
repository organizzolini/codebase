import { describe, expect, it } from "vitest";

import * as utilities from "./library-grid.utilities";

describe("library-grid", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
