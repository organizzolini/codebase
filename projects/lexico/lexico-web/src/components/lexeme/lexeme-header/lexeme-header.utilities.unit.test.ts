import { describe, expect, it } from "vitest";

import * as utilities from "./lexeme-header.utilities";

describe("lexeme-header", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
