import { describe, expect, it } from "vitest";

import * as utilities from "./library-text-tree.utilities";

describe("library-text-tree", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
