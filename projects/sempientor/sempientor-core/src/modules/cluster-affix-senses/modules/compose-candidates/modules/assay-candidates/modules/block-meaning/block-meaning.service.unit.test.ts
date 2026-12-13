import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../../../similar-senses/similar-senses.service";
import { ScoreCoinagesService } from "../../../score-coinages/score-coinages.service";

import { BlockMeaningService } from "./block-meaning.service";

import type { Model } from "../../../../../../../model/model.types";

describe(BlockMeaningService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BlockMeaningService, {
      mocks: [DataSource, ScoreCoinagesService, SimilarSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(BlockMeaningService);
  });
});
