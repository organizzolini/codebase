import { describe, expect, it } from "vitest";

import * as utilities from "./parent-box.utilities";

describe("parent-box", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
