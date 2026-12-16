import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import {
  buildTestingModule,
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { MODEL } from "../../../../../model/model.constants";
import { ModelModule } from "../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../similar-senses/similar-senses.module";
import { SimilarSensesService } from "../../../../../similar-senses/similar-senses.service";

import { ProbePointsModule } from "./probe-points.module";
import { ProbePointsService } from "./probe-points.service";

import type { Model } from "../../../../../model/model.types";

describe(ProbePointsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProbePointsService, {
      mocks: [DataSource, SimilarSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(ProbePointsService);
  });

  describe(ProbePointsModule, () => {
    it("imports the model and similar senses modules and exports the service", () => {
      expectModuleImports(ProbePointsModule, ModelModule, SimilarSensesModule);
      expectModuleExports(ProbePointsModule, ProbePointsService);
    });
  });
});
