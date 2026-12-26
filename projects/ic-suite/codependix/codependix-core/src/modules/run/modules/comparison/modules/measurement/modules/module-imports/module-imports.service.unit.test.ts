import { describe, expect, it } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModuleGraphService } from "../../../../../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../../../nestjs-project/nestjs-project.service";
import { GraphReaderService } from "../../../../../graph-reader/graph-reader.service";

import { ModuleImportsService } from "./module-imports.service";

describe(ModuleImportsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModuleImportsService, {
      mocks: [
        GraphReaderService,
        LoggerService,
        ModuleGraphService,
        NeighborhoodService,
        NestjsProjectService,
      ],
    });

    expect(instance).toBeInstanceOf(ModuleImportsService);
  });
});
