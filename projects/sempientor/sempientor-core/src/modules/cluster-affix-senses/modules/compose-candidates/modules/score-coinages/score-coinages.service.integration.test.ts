import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  directionOf,
  vectorOf,
  WIDTH,
} from "../../../../../../../testing/controlled-directions";
import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../../../testing/line-files";
import { addSingWord } from "../../../../../../../testing/review-survey";
import { splitsFromWordAffixes } from "../../../../../../../testing/splits";
import { vectorLiteral } from "../../../../../embed-senses/embed-senses.utilities";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../ingestion/ingestion.service";
import { DiscoverAffixesModule } from "../../../../../morphemize/modules/discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../../../morphemize/modules/discover-affixes/discover-affixes.service";
import { MorphemizeModule } from "../../../../../morphemize/morphemize.module";
import { MorphemizeService } from "../../../../../morphemize/morphemize.service";
import { ClusterAffixSensesModule } from "../../../../cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../../cluster-affix-senses.service";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { ComposeCandidatesService } from "../../compose-candidates.service";

import { ScoreCoinagesModule } from "./score-coinages.module";
import { ScoreCoinagesService } from "./score-coinages.service";
import { weightedScore } from "./score-coinages.utilities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Seeding a survey from the fixtures takes longer than a hook's default. */
const SURVEY_TIMEOUT_MILLISECONDS = 60_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** The genuine entries of five bases: fair, kind, new, wrap and singe. */
const BASES_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/composition-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** Every component of a reading as the database stores it. */
interface StoredReading {
  familiarity: number;
  id: string;
  judgeRating: number;
  productivity: number;
  score: number;
  typicality: number;
}

/** The weighted score the components of a stored reading should sum to. */
function expectedScore(reading: StoredReading): number {
  return weightedScore({
    familiarity: reading.familiarity,
    judge: reading.judgeRating,
    productivity: reading.productivity,
    typicality: reading.typicality,
  });
}

/** A reading that is absent, so the test fails on its missing values rather than on a crash. */
const emptyReading: StoredReading = {
  familiarity: 0,
  id: "",
  judgeRating: 0,
  productivity: 0,
  score: 0,
  typicality: 0,
};

describe(ScoreCoinagesService, () => {
  let database: DatabaseTestingModule;
  let service: ScoreCoinagesService;
  let surveyId: string;
  let wordLines: string[];
  let baseLines: string[];

  /** Every reading of the survey, in id order. */
  async function readings(): Promise<StoredReading[]> {
    return database.dataSource.query<StoredReading[]>(
      `select id, productivity, typicality, familiarity, score,
              judge_rating as "judgeRating"
         from coinage_readings where survey_id = $1 order by id`,
      [surveyId],
    );
  }

  beforeAll(async () => {
    const words = await readFile(WORDS_FIXTURE, "utf8");
    const bases = await readFile(BASES_FIXTURE, "utf8");

    wordLines = words.split("\n").filter(Boolean);
    baseLines = bases.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        ScoreCoinagesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ScoreCoinagesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    const stream = (lines: string[]): Readable =>
      Readable.from(lines.map((line) => `${line}\n`));

    await database.dataSource.query(
      "truncate table surveys, corpus_frequencies, ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(stream([...wordLines, ...baseLines]), "jsonl"),
      );
    await database.module
      .get(MorphemizeService)
      .morphemizeFile(await writeStreamFile(stream(wordLines), "jsonl"));
    await addSingWord(database.dataSource);
    await database.module.get(DiscoverAffixesService).discoverAffixes();
    await splitsFromWordAffixes(database.dataSource);

    const senses = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
        order by w.lemma, s.position`,
    );

    // Hand-built vectors are the disclosed test input that makes the clusters.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        senses
          .map(({ lemma, position }) =>
            vectorOf(directionOf(lemma, position), position),
          )
          .map((vector) => vectorLiteral(vector)),
        MODEL,
      ],
    );
    await database.module
      .get(ClusterAffixSensesService)
      .clusterAffixSenses({ embeddingModel: MODEL, minimumWords: 1 });

    ({ surveyId } = await database.module
      .get(ComposeCandidatesService)
      .composeCandidates());
  }, SURVEY_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("keeps every component of every reading between zero and one after a survey", async () => {
    expect.hasAssertions();

    await service.rescore(surveyId);

    const stored = await readings();

    expect(stored.length).toBeGreaterThan(0);

    for (const reading of stored) {
      for (const value of [
        reading.productivity,
        reading.typicality,
        reading.familiarity,
        reading.judgeRating,
        reading.score,
      ]) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }

      expect(reading.score).toBeCloseTo(expectedScore(reading), 9);
    }
  });

  it("writes the weighted sum of the components as the score, judging an unjudged reading at one half", async () => {
    expect.hasAssertions();

    await service.rescore(surveyId);

    const [reading] = await readings();

    expect(reading?.judgeRating).toBe(0.5);
    expect(reading?.score).toBeCloseTo(
      expectedScore(reading ?? emptyReading),
      9,
    );
  });

  it("rescores only the readings asked for, and none for an empty list", async () => {
    expect.hasAssertions();

    const [first, ...rest] = await readings();

    await expect(service.rescore(surveyId, [])).resolves.toBe(0);
    await expect(service.rescore(surveyId, [first?.id ?? ""])).resolves.toBe(1);
    expect(rest.length).toBeGreaterThan(0);
  });

  it("changes only familiarity when a corpus loads after the survey", async () => {
    expect.hasAssertions();

    await service.rescore(surveyId);
    const before = await readings();

    await database.dataSource.query(
      `insert into corpus_frequencies (language, word, occurrences)
       select 'en', form, 1 from morpheme_forms where kind = 'root' and language = 'en'`,
    );
    await service.rescore(surveyId);
    const after = await readings();

    expect(after.map(({ productivity }) => productivity)).toStrictEqual(
      before.map(({ productivity }) => productivity),
    );
    expect(after.map(({ typicality }) => typicality)).toStrictEqual(
      before.map(({ typicality }) => typicality),
    );
    expect(after.map(({ judgeRating }) => judgeRating)).toStrictEqual(
      before.map(({ judgeRating }) => judgeRating),
    );
    expect(after.map(({ familiarity }) => familiarity)).not.toStrictEqual(
      before.map(({ familiarity }) => familiarity),
    );
  });
});
