import { describe, expect, it } from "vitest";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import {
  SempientorCoreModule,
  SempientorCoreService,
  SempientorIngestionModule,
  SempientorMorphemizeModule,
  SempientorPronunciationBackfillModule,
} from "./index";

describe("sempientor-core public API", () => {
  it("wires the core module over the database, ingestion, morphemize and pronunciation backfill modules", () => {
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCoreModule,
    );

    expect(imports).toStrictEqual([
      SempientorDatabaseModule,
      SempientorIngestionModule,
      SempientorMorphemizeModule,
      SempientorPronunciationBackfillModule,
    ]);
  });

  it("exports the core service, ingestion, morphemize and pronunciation backfill modules from the core module", () => {
    const exported: unknown = Reflect.getMetadata(
      "exports",
      SempientorCoreModule,
    );

    expect(exported).toStrictEqual([
      SempientorCoreService,
      SempientorIngestionModule,
      SempientorMorphemizeModule,
      SempientorPronunciationBackfillModule,
    ]);
  });
});
