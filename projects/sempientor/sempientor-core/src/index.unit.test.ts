import { describe, expect, it } from "vitest";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import {
  SempientorCoreModule,
  SempientorCoreService,
  SempientorDiffAffixSensesModule,
  SempientorDiscoverAffixesModule,
  SempientorIngestionModule,
  SempientorLearnPhonotacticsModule,
  SempientorMorphemizeModule,
  SempientorPronunciationBackfillModule,
  SempientorScoreWordlikenessModule,
  SempientorSurveyPhonotacticModule,
} from "./index";

describe("sempientor-core public API", () => {
  it("wires the core module over the database, ingestion, morphemize and pronunciation backfill modules", () => {
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCoreModule,
    );

    expect(imports).toStrictEqual([
      SempientorDatabaseModule,
      SempientorDiffAffixSensesModule,
      SempientorDiscoverAffixesModule,
      SempientorIngestionModule,
      SempientorLearnPhonotacticsModule,
      SempientorMorphemizeModule,
      SempientorPronunciationBackfillModule,
      SempientorScoreWordlikenessModule,
      SempientorSurveyPhonotacticModule,
    ]);
  });

  it("exports the core service and the entry service modules from the core module", () => {
    const exported: unknown = Reflect.getMetadata(
      "exports",
      SempientorCoreModule,
    );

    expect(exported).toStrictEqual([
      SempientorCoreService,
      SempientorDiffAffixSensesModule,
      SempientorDiscoverAffixesModule,
      SempientorIngestionModule,
      SempientorLearnPhonotacticsModule,
      SempientorMorphemizeModule,
      SempientorPronunciationBackfillModule,
      SempientorScoreWordlikenessModule,
      SempientorSurveyPhonotacticModule,
    ]);
  });
});
