import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "../../../../../../../render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "../../../../../../../render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "../../../../../../../render-mermaid/render-mermaid.service";
import { RenderOptionsSqlService } from "../../../../../../../render-options/modules/render-options-sql/render-options-sql.service";
import { RenderTreesGraphService } from "../render-trees-graph/render-trees-graph.service";

import { RenderTreesBatchesService } from "./render-trees-batches.service";

import type { GraphTreeSql, GraphTreeTable } from "../../render-trees.types";
import type { DataSource } from "typeorm";

describe(RenderTreesBatchesService, () => {
  let batchesService: RenderTreesBatchesService;

  beforeAll(async () => {
    ({ instance: batchesService } = await buildTestingModule(
      RenderTreesBatchesService,
      {
        providers: [
          RenderTreesGraphService,
          RenderMermaidService,
          RenderMermaidFlowchartService,
          RenderMermaidSectionsService,
          RenderOptionsSqlService,
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderTreesBatchesService, {
      providers: [
        RenderTreesGraphService,
        RenderMermaidService,
        RenderMermaidFlowchartService,
        RenderMermaidSectionsService,
        RenderOptionsSqlService,
      ],
    });

    expect(instance).toBeInstanceOf(RenderTreesBatchesService);
  });

  it("splits ids into batches of the given size, keeping their order", () => {
    expect(batchesService.chunkIds(["a", "b", "c", "d", "e"], 2)).toStrictEqual(
      [["a", "b"], ["c", "d"], ["e"]],
    );
  });

  it("returns no batch for no ids", () => {
    expect(batchesService.chunkIds([], 2)).toStrictEqual([]);
  });

  it("keeps every id in one batch when the size is larger than the list", () => {
    expect(batchesService.chunkIds(["a", "b"], 500)).toStrictEqual([
      ["a", "b"],
    ]);
  });

  it.each([0, -1, 1.5, Number.NaN])(
    "rejects the batch size %s before reading any row",
    async (batchSize) => {
      await expect(
        batchesService.loadTreeRows(
          createMock<DataSource>(),
          createMock<GraphTreeTable>(),
          { batchSize, sql: createMock<GraphTreeSql>() },
        ),
      ).rejects.toThrow("batchSize must be a positive integer");
    },
  );
});
