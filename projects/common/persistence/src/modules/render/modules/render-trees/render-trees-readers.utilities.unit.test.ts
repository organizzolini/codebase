import { describe, expect, it } from "vitest";

import * as utilities from "./render-trees-readers.utilities";

describe("render-trees-readers", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
