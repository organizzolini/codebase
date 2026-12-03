import { describe, expect, it } from "vitest";

import * as utilities from "./measure.utilities";

describe("measure", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
