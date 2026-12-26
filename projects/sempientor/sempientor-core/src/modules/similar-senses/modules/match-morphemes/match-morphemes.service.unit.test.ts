import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { MODEL } from "../../../model/model.constants";
import { SimilarSensesService } from "../../similar-senses.service";

import { MatchMorphemesService } from "./match-morphemes.service";

import type { Model } from "../../../model/model.types";

describe(MatchMorphemesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MatchMorphemesService, {
      mocks: [DataSource, SimilarSensesService],
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        VectorsService,
      ],
    });

    expect(instance).toBeInstanceOf(MatchMorphemesService);
  });
});
