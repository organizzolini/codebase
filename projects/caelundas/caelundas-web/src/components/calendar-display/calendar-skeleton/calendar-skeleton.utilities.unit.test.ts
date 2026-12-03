import { describe, expect, it } from "vitest";

import * as utilities from "./calendar-skeleton.utilities";

describe("calendar-skeleton", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
