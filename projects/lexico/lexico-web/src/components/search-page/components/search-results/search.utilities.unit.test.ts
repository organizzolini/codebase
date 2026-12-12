import { describe, expect, it } from "vitest";

import * as utilities from "./search.utilities";

describe("search", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
