import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VectorsService } from "../embed-senses/modules/vectors/vectors.service";
import { MODEL } from "../model/model.constants";

import { SimilarSensesService } from "./similar-senses.service";

import type { Model } from "../model/model.types";

describe(SimilarSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SimilarSensesService, {
      mocks: [DataSource],
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        VectorsService,
      ],
    });

    expect(instance).toBeInstanceOf(SimilarSensesService);
  });
});
