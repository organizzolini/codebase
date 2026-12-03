import { describe, expect, it } from "vitest";

import * as utilities from "./postgresql-erd-sections.utilities";

describe("postgresql-erd-sections", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
