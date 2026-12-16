import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import {
  buildTestingModule,
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { MODEL } from "../model/model.constants";
import { ModelModule } from "../model/model.module";

import { EmbedSensesModule } from "./embed-senses.module";
import { EmbedSensesService } from "./embed-senses.service";

import type { Model } from "../model/model.types";

describe(EmbedSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbedSensesService, {
      mocks: [DataSource, GraphRunsService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(EmbedSensesService);
  });

  describe(EmbedSensesModule, () => {
    it("imports the model module and exports the service", () => {
      expectModuleImports(EmbedSensesModule, ModelModule);
      expectModuleExports(EmbedSensesModule, EmbedSensesService);
    });
  });
});
