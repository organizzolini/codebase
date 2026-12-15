import { createMock } from "@golevelup/ts-vitest";

import { DataSource } from "@codebase/sempientor-db";

import { BlockMeaningService } from "../src/modules/compose-candidates/modules/block-meaning/block-meaning.service";
import { ModelVerdictsService } from "../src/modules/compose-candidates/modules/block-meaning/modules/model-verdicts/model-verdicts.service";
import { SimilarSensesService } from "../src/modules/compose-candidates/modules/similar-senses/similar-senses.service";
import { EmbedSensesService } from "../src/modules/embed-senses/embed-senses.service";
import { MODEL } from "../src/modules/model/model.constants";

import type { Model } from "../src/modules/model/model.types";
import type { Provider } from "@nestjs/common";

/** Providers of the block-meaning service over mocked dependencies, for unit tests of its callers. */
export function blockMeaningProviders(): Provider[] {
  return [
    BlockMeaningService,
    ...[
      DataSource,
      ModelVerdictsService,
      SimilarSensesService,
      EmbedSensesService,
    ].map((provide) => ({ provide, useValue: createMock<object>() })),
    { provide: MODEL, useValue: createMock<Model>() },
  ];
}

/** The embedding service over a database and model; its text helpers touch neither. */
export function embedSensesOver(
  dataSource: DataSource,
  model: Model,
): EmbedSensesService {
  return new EmbedSensesService(dataSource, model);
}

/** The block-meaning service for the callers that only use its text helpers. */
export function textBlockMeaning(model: Model): BlockMeaningService {
  const dataSource = createMock<DataSource>();

  return new BlockMeaningService(
    dataSource,
    createMock<ModelVerdictsService>(),
    createMock<SimilarSensesService>(),
    model,
    embedSensesOver(dataSource, model),
  );
}
