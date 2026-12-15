import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScoreWordlikenessService } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.service";
import { EmbedSensesService } from "../../../../../embed-senses/embed-senses.service";
import { MODEL } from "../../../../../model/model.constants";
import { BlockMeaningService } from "../../../block-meaning/block-meaning.service";
import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";

import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";
import { CompositionStepsService } from "./modules/composition-steps/composition-steps.service";

import type { Model } from "../../../../../model/model.types";

describe(ComposeCandidatesFromMatchesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComposeCandidatesFromMatchesService,
      {
        mocks: [
          BlockMeaningService,
          CompositionStepsService,
          DataSource,
          EmbedSensesService,
          ScoreWordlikenessService,
          SimilarSensesService,
        ],
        providers: [{ provide: MODEL, useValue: createMock<Model>() }],
      },
    );

    expect(instance).toBeInstanceOf(ComposeCandidatesFromMatchesService);
  });
});
