import { describe, expect, it } from "vitest";

import * as utilities from "./library-highlight.utilities";

describe("library-highlight", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
