import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "./render-mermaid-flowchart.service";

describe(RenderMermaidFlowchartService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderMermaidFlowchartService,
    );

    expect(instance).toBeInstanceOf(RenderMermaidFlowchartService);
  });
});
