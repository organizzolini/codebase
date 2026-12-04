import { describe, expect, it } from "vitest";

import * as utilities from "./library-toolbar-api.utilities";

describe("library-toolbar-api", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
