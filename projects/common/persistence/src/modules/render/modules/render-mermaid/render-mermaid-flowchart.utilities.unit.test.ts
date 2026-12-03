import { describe, expect, it } from "vitest";

import * as utilities from "./render-mermaid-flowchart.utilities";

describe("render-mermaid-flowchart", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });
});
