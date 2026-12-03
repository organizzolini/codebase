import { describe, expect, it } from "vitest";

import * as utilities from "./use-meanders.utilities";

describe("use-meanders", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
