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

import {
  FAMILIARITY_SATURATION,
  PRODUCTIVITY_SATURATION,
  SENSE_COUNT_SATURATION,
} from "./score-coinages.constants";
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

/** One part of a reading, with the affix's sense it applies. */
interface Part {
  form: string;
  kind: string;
  language: string;
  morphemeId: string;
  senseId: null | string;
}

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

  /** The first reading with exactly one affix on a root that is a word. */
  async function singleAffixReading(): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      `select c.id from coinage_readings c
         join coinage_reading_parts p on p.coinage_id = c.id
         join morpheme_forms f on f.id = p.morpheme_id
        where c.survey_id = $1
        group by c.id
       having count(*) = 2
          and count(*) filter (where f.kind::text in ('prefix', 'suffix')) = 1
          and count(*) filter (where f.kind::text = 'root' and f.word_id is not null) = 1
        order by c.id limit 1`,
      [surveyId],
    );

    return row?.id ?? "";
  }

  /** The parts of a reading, in word order, with the sense the affix applies. */
  async function partsOf(readingId: string): Promise<Part[]> {
    return database.dataSource.query<Part[]>(
      `select f.id as "morphemeId", f.form, f.kind::text as kind,
              f.language, p.sense_id as "senseId"
         from coinage_reading_parts p
         join morpheme_forms f on f.id = p.morpheme_id
        where p.coinage_id = $1 order by p.position`,
      [readingId],
    );
  }

  /** The stored row of one reading. */
  async function storedOf(readingId: string): Promise<StoredReading> {
    const all = await readings();

    return all.find(({ id }) => id === readingId) ?? emptyReading;
  }

  /** Productivity from the morpheme's per-part counts, read apart from the scoring SQL. */
  async function productivityOf(affix: Part, base: Part): Promise<number> {
    const [row] = await database.dataSource.query<{ n: number }[]>(
      `select coalesce(max(m.word_count), 0)::int as n
         from morpheme_speech_parts m
        where m.morpheme_id = $1
          and m.part_of_speech in (
            select w.part_of_speech from words w
             where w.language = $2 and w.lemma = $3)`,
      [affix.morphemeId, base.language, base.form],
    );

    return Math.log(1 + (row?.n ?? 0)) / Math.log(1 + PRODUCTIVITY_SATURATION);
  }

  /** Typicality as the sense's members over the morpheme's members, zero when none. */
  async function typicalityOf(affix: Part): Promise<number> {
    const [row] = await database.dataSource.query<
      { own: number; total: number }[]
    >(
      `select (select count(*)::int from morpheme_sense_members where sense_id = $2) as own,
              (select count(*)::int from morpheme_sense_members x
                 join morpheme_senses s on s.id = x.sense_id
                where s.morpheme_id = $1) as total`,
      [affix.morphemeId, affix.senseId],
    );

    return row === undefined || row.total === 0 ? 0 : row.own / row.total;
  }

  /** Familiarity from the corpus when its language is loaded, else from the base's senses. */
  async function familiarityOf(base: Part): Promise<number> {
    const [corpus] = await database.dataSource.query<
      { loaded: boolean; occurrences: null | number }[]
    >(
      `select exists (select 1 from corpus_frequencies where language = $1) as loaded,
              (select max(occurrences)::int from corpus_frequencies
                where language = $1 and lower(word) = $2) as occurrences`,
      [base.language, base.form],
    );

    if (corpus?.loaded) {
      return (
        Math.log(1 + (corpus.occurrences ?? 0)) /
        Math.log(1 + FAMILIARITY_SATURATION)
      );
    }

    const [row] = await database.dataSource.query<{ senses: number }[]>(
      `select count(*)::int as senses from senses s
         join words w on w.id = s.word_id
        where w.language = $1 and w.lemma = $2`,
      [base.language, base.form],
    );

    return (
      Math.log(1 + (row?.senses ?? 0)) / Math.log(1 + SENSE_COUNT_SATURATION)
    );
  }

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

  it("pins productivity, typicality and sense-count familiarity of a single-affix reading to their formulas", async () => {
    expect.hasAssertions();

    const readingId = await singleAffixReading();
    const parts = await partsOf(readingId);
    const affix = parts.find(
      ({ kind }) => kind === "prefix" || kind === "suffix",
    );
    const base = parts.find(({ kind }) => kind === "root");

    expect(affix).toBeDefined();
    expect(base).toBeDefined();

    if (affix === undefined || base === undefined) return;

    // The fixture gives the affix no counts, so the test sets one: 50 words of the base's part of speech.
    const [pos] = await database.dataSource.query<{ partOfSpeech: string }[]>(
      `select min(part_of_speech) as "partOfSpeech" from words
        where language = $1 and lemma = $2`,
      [base.language, base.form],
    );
    await database.dataSource.query(
      "delete from morpheme_speech_parts where morpheme_id = $1",
      [affix.morphemeId],
    );
    await database.dataSource.query(
      `insert into morpheme_speech_parts (morpheme_id, part_of_speech, word_count)
       values ($1, $2, 50)`,
      [affix.morphemeId, pos?.partOfSpeech ?? ""],
    );

    await service.rescore(surveyId, [readingId]);

    const stored = await storedOf(readingId);

    expect(stored.productivity).toBeCloseTo(
      Math.log(51) / Math.log(1 + PRODUCTIVITY_SATURATION),
      9,
    );
    expect(stored.productivity).toBeCloseTo(
      await productivityOf(affix, base),
      9,
    );
    expect(stored.typicality).toBeCloseTo(await typicalityOf(affix), 9);
    expect(stored.familiarity).toBeCloseTo(await familiarityOf(base), 9);
    // A zero on each side would pass the equalities above without checking the formula.
    expect(stored.productivity).toBeGreaterThan(0);
    expect(stored.typicality).toBeGreaterThan(0);
    expect(stored.familiarity).toBeGreaterThan(0);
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

  it("recomputes only the readings asked for, leaving every other score as it was", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update coinage_readings set score = 0.123 where survey_id = $1",
      [surveyId],
    );
    const readingId = await singleAffixReading();

    await expect(service.rescore(surveyId, [])).resolves.toBe(0);
    await expect(service.rescore(surveyId, [readingId])).resolves.toBe(1);

    const stored = await readings();

    expect(stored.find(({ id }) => id === readingId)?.score).toBeCloseTo(
      expectedScore(await storedOf(readingId)),
      9,
    );

    const others = stored.filter(({ id }) => id !== readingId);

    expect(others.length).toBeGreaterThan(0);
    expect(others.map(({ score }) => score)).toStrictEqual(
      others.map(() => 0.123),
    );
  });

  it("moves familiarity to the corpus formula after a late corpus load, and the score follows it", async () => {
    expect.hasAssertions();

    const readingId = await singleAffixReading();
    const parts = await partsOf(readingId);
    const base = parts.find(({ kind }) => kind === "root");

    expect(base).toBeDefined();

    if (base === undefined) return;

    await service.rescore(surveyId);
    const before = await readings();
    const beforeOne = await storedOf(readingId);

    await database.dataSource.query(
      "insert into corpus_frequencies (language, word, occurrences) values ($1, $2, 5000)",
      [base.language, base.form],
    );
    await service.rescore(surveyId);
    const after = await readings();
    const afterOne = await storedOf(readingId);

    expect(afterOne.familiarity).toBeCloseTo(
      Math.log(5001) / Math.log(1 + FAMILIARITY_SATURATION),
      9,
    );
    expect(afterOne.familiarity).not.toBeCloseTo(beforeOne.familiarity, 6);
    expect(afterOne.score).toBeCloseTo(expectedScore(afterOne), 9);
    expect(afterOne.score).not.toBeCloseTo(beforeOne.score, 6);
    expect(after.map(({ productivity }) => productivity)).toStrictEqual(
      before.map(({ productivity }) => productivity),
    );
    expect(after.map(({ typicality }) => typicality)).toStrictEqual(
      before.map(({ typicality }) => typicality),
    );
    expect(after.map(({ judgeRating }) => judgeRating)).toStrictEqual(
      before.map(({ judgeRating }) => judgeRating),
    );
    await expect(familiarityOf(base)).resolves.toBeCloseTo(
      afterOne.familiarity,
      9,
    );
  });
});
