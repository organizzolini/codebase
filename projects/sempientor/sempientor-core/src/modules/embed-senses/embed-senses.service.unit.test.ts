import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../model/model.constants";

import { EmbedSensesService } from "./embed-senses.service";
import { VectorsService } from "./modules/vectors/vectors.service";

import type { Model } from "../model/model.types";

describe(EmbedSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbedSensesService, {
      mocks: [DataSource, GraphRunsService],
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        VectorsService,
      ],
    });

    expect(instance).toBeInstanceOf(EmbedSensesService);
  });
});
