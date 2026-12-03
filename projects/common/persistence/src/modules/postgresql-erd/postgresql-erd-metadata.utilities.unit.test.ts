import { describe, expect, it } from "vitest";

import * as utilities from "./postgresql-erd-metadata.utilities";

describe("postgresql-erd-metadata", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
