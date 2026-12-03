import { describe, expect, it } from "vitest";

import * as utilities from "./reader-header.utilities";

describe("reader-header", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
