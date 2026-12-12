import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../../../model/model.constants";
import { ScoreWordlikenessService } from "../../../../../pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.service";
import { SimilarSensesService } from "../../../../../similar-senses/similar-senses.service";

import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";

import type { Model } from "../../../../../model/model.types";

describe(ComposeCandidatesFromMatchesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComposeCandidatesFromMatchesService,
      {
        mocks: [DataSource, ScoreWordlikenessService, SimilarSensesService],
        providers: [{ provide: MODEL, useValue: createMock<Model>() }],
      },
    );

    expect(instance).toBeInstanceOf(ComposeCandidatesFromMatchesService);
  });
});
