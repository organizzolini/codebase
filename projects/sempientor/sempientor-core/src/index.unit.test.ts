import { describe, expect, it } from "vitest";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { ResumableLinesModule } from "./modules/core/modules/resumable-lines/resumable-lines.module";

import {
  SempientorCoreModule,
  SempientorCoreService,
  SempientorIngestionModule,
  SempientorMorphemizeModule,
  SempientorPronunciationBackfillModule,
} from "./index";

describe("sempientor-core public API", () => {
  it("wires the core module over the database, ingestion, morphemize, pronunciation backfill and resumable lines modules", () => {
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCoreModule,
    );

    expect(imports).toStrictEqual([
      SempientorDatabaseModule,
      SempientorIngestionModule,
      SempientorMorphemizeModule,
      SempientorPronunciationBackfillModule,
      ResumableLinesModule,
    ]);
  });

  it("exports the core service and the entry service modules from the core module", () => {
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
