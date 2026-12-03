import { describe, expect, it } from "vitest";

import * as utilities from "./lexeme-translations.utilities";

describe("lexeme-translations", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
