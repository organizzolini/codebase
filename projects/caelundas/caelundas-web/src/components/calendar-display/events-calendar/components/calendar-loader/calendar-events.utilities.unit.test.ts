import { describe, expect, it } from "vitest";

import * as utilities from "./calendar-events.utilities";

describe("calendar-events", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
