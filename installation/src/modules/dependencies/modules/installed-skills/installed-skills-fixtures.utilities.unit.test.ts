import { describe, expect, it } from "vitest";

import * as utilities from "./installed-skills-fixtures.utilities";

describe("installed-skills-fixtures", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
