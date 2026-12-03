import { describe, expect, it } from "vitest";

import * as utilities from "./masonry.utilities";

describe("masonry", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
