import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "../../../../../render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "../../../../../render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "../../../../../render-mermaid/render-mermaid.service";
import { RenderOptionsColumnsService } from "../../../../../render-options/modules/render-options-columns/render-options-columns.service";
import { RenderOptionsSqlService } from "../../../../../render-options/modules/render-options-sql/render-options-sql.service";

import { RenderTreesBatchesService } from "./modules/render-trees-batches/render-trees-batches.service";
import { RenderTreesGraphService } from "./modules/render-trees-graph/render-trees-graph.service";
import { RenderTreesService } from "./render-trees.service";

describe(RenderTreesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderTreesService, {
      providers: [
        RenderTreesBatchesService,
        RenderTreesGraphService,
        RenderMermaidService,
        RenderMermaidFlowchartService,
        RenderMermaidSectionsService,
        RenderOptionsSqlService,
        RenderOptionsColumnsService,
      ],
    });

    expect(instance).toBeInstanceOf(RenderTreesService);
  });
});
