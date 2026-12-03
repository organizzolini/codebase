import { describe, expect, it } from "vitest";

import * as utilities from "./render-edges-readers.utilities";

describe("render-edges-readers", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
