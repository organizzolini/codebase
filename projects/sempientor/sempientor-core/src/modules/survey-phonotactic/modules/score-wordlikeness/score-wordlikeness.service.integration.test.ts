import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  DataSource,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../testing/line-files";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../core/modules/ingestion/ingestion.service";
import { PronunciationBackfillModule } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.module";
import { PronunciationBackfillService } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.service";
import { LearnPhonotacticsModule } from "../learn-phonotactics/learn-phonotactics.module";
import { LearnPhonotacticsService } from "../learn-phonotactics/learn-phonotactics.service";
import { TranscriptionsService } from "../learn-phonotactics/modules/transcriptions/transcriptions.service";

import { ScoreWordlikenessModule } from "./score-wordlikeness.module";
import { ScoreWordlikenessService } from "./score-wordlikeness.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon and CMU dictionary fixtures. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);

describe(ScoreWordlikenessService, () => {
  let scoreWordlikenessService: ScoreWordlikenessService;

  let database: DatabaseTestingModule;
  let learn: LearnPhonotacticsService;
  let load: ScoreWordlikenessService;

  /** A stream of a fixture file's lines. */
  async function streamOf(file: string): Promise<Readable> {
    const text = await readFile(path.join(FIXTURES, file), "utf8");

    return Readable.from(
      text
        .split("\n")
        .filter(Boolean)
        .map((line) => `${line}\n`),
    );
  }

  beforeAll(async () => {
    ({ instance: scoreWordlikenessService } = await buildTestingModule(
      ScoreWordlikenessService,
      { mocks: [DataSource], providers: [TranscriptionsService] },
    ));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        LearnPhonotacticsModule,
        PronunciationBackfillModule,
        ScoreWordlikenessModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    learn = database.module.get(LearnPhonotacticsService);
    load = database.module.get(ScoreWordlikenessService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `truncate table pronunciations, senses, words, phonotactic_segments, phonotactic_biphones cascade`,
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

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

    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          await streamOf("wiktionary/english-lexicon.jsonl"),
          "jsonl",
        ),
      );
    await database.module
      .get(PronunciationBackfillService)
      .backfillFile(
        await writeStreamFile(
          await streamOf("pronunciation-dictionary.dict"),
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
