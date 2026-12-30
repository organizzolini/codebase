import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ingestLines } from "../../../../../testing/database/lexicon";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../testing/database/sempientor-database";
import {
  readFixtureLines,
  removeLineFiles,
  writeLinesFile,
} from "../../../../../testing/line-files";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { PronunciationBackfillModule } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.module";
import { PronunciationBackfillService } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.service";
import { LearnPhonotacticsModule } from "../learn-phonotactics/learn-phonotactics.module";
import { LearnPhonotacticsService } from "../learn-phonotactics/learn-phonotactics.service";
import { TranscriptionsService } from "../learn-phonotactics/modules/transcriptions/transcriptions.service";

import { ScoreWordlikenessModule } from "./score-wordlikeness.module";
import { ScoreWordlikenessService } from "./score-wordlikeness.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

describe(ScoreWordlikenessService, () => {
  let scoreWordlikenessService: ScoreWordlikenessService;

  let database: DatabaseTestingModule;
  let learn: LearnPhonotacticsService;
  let load: ScoreWordlikenessService;

  beforeAll(async () => {
    ({ instance: scoreWordlikenessService } = await buildTestingModule(
      ScoreWordlikenessService,
      { mocks: [DataSource], providers: [TranscriptionsService] },
    ));

    database = await startSempientorDatabase(
      IngestionModule,
      LearnPhonotacticsModule,
      PronunciationBackfillModule,
      ScoreWordlikenessModule,
    );
    learn = database.module.get(LearnPhonotacticsService);
    load = database.module.get(ScoreWordlikenessService);
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `truncate table pronunciations, senses, words, phonotactic_segments, phonotactic_biphones cascade`,
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails to load a model before anything is learned", async () => {
    expect.hasAssertions();

    await expect(load.loadModel()).rejects.toThrow(
      /run the learn-phonotactics command/u,
    );
  });

  it("fails to load a model when only the segments are learned", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "insert into phonotactic_segments (slot, slot_index, segment, occurrences, probability) values ('onset', 0, 'k', 1, 1)",
    );

    await expect(load.loadModel()).rejects.toThrow(
      /run the learn-phonotactics command/u,
    );
  });

  it("scores against the probabilities learnPhonotactics wrote", async () => {
    expect.hasAssertions();

    await ingestLines(
      database,
      await readFixtureLines("wiktionary/english-lexicon.jsonl"),
    );
    await database.module
      .get(PronunciationBackfillService)
      .backfillFile(
        await writeLinesFile(
          await readFixtureLines("pronunciation-dictionary.dict"),
          "dict",
        ),
      );
    const summary = await learn.learnPhonotactics();
    const model = await load.loadModel();

    expect(model.segments.size).toBe(summary.segments);
    expect(model.biphones.size).toBe(summary.biphones);

    const attested = scoreWordlikenessService.scoreSyllables(model, [
      { coda: ["t"], nucleus: ["æ"], onset: ["k"] },
    ]);
    const absent = scoreWordlikenessService.scoreSyllables(model, [
      { coda: ["ŋ"], nucleus: ["æ"], onset: ["ŋ"] },
    ]);

    expect(attested.unseen).toBe(0);
    expect(absent.unseen).toBeGreaterThan(0);
    expect(absent.score).toBeGreaterThan(0);
    expect(absent.score).toBeLessThan(attested.score);
  });
});
