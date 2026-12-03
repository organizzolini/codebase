import { describe, expect, it } from "vitest";

import * as utilities from "./reader-hint.utilities";

describe("reader-hint", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
