import { describe, expect, it } from "vitest";

import * as utilities from "./lexeme-match.utilities";

describe("lexeme-match", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
