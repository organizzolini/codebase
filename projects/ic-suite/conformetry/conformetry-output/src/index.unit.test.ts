import { describe, expect, it } from "vitest";

import * as output from "./index.js";

describe("conformetry-output index", () => {
  it("exports only what reports an inventory", () => {
    expect(Object.keys(output).toSorted()).toStrictEqual(
      [
        "InventoryModule",
        "InventoryService",
        "ReportingModule",
        "ReportingService",
      ].toSorted(),
    );
  });
});
