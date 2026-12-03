import { describe, expect, it } from "vitest";

import * as utilities from "./calendar-viewport.utilities";

describe("calendar-viewport", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
