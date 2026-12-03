import { describe, expect, it } from "vitest";

import * as utilities from "./history-list.utilities";

describe("history-list", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
