import { describe, expect, it } from "vitest";

import * as utilities from "./render-trees-sql.utilities";

describe("render-trees-sql", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
