import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import {
  buildTestingModule,
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ScoreWordlikenessModule } from "../../../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.module";
import { ScoreWordlikenessService } from "../../../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.service";
import { MODEL } from "../../../../../../../model/model.constants";
import { ModelModule } from "../../../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../../../similar-senses/similar-senses.module";
import { SimilarSensesService } from "../../../../../../../similar-senses/similar-senses.service";

import { ComposeCandidatesFromMatchesModule } from "./compose-candidates-from-matches.module";
import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";

import type { Model } from "../../../../../../../model/model.types";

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

  describe(ComposeCandidatesFromMatchesModule, () => {
    it("imports the model, wordlikeness and similar senses modules and exports the service", () => {
      expectModuleImports(
        ComposeCandidatesFromMatchesModule,
        ModelModule,
        ScoreWordlikenessModule,
        SimilarSensesModule,
      );
      expectModuleExports(
        ComposeCandidatesFromMatchesModule,
        ComposeCandidatesFromMatchesService,
      );
    });
  });
});
