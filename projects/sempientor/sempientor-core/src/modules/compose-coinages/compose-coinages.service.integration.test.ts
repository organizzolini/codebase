import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { directionOf, vectorOf } from "../../../testing/controlled-directions";
import { clusterAffixSenses } from "../../../testing/database/affixes";
import { placeSenses } from "../../../testing/database/embeddings";
import {
  ingestLines,
  morphemizeLines,
} from "../../../testing/database/lexicon";
import { addSingWord } from "../../../testing/database/review-survey";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../testing/database/sempientor-database";
import { readFixtureLines, removeLineFiles } from "../../../testing/line-files";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { MorphemizeModule } from "../core/modules/morphemize/morphemize.module";
import { DiscoverAffixesModule } from "../discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../discover-affixes/discover-affixes.service";
import { ClusterAffixSensesModule } from "../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service";

import { ComposeCoinagesModule } from "./compose-coinages.module";
import { ComposeCoinagesService } from "./compose-coinages.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

describe(ComposeCoinagesService, () => {
  let database: DatabaseTestingModule;
  let service: ComposeCoinagesService;
  let wordLines: string[];
  let baseLines: string[];

  beforeAll(async () => {
    wordLines = await readFixtureLines("wiktionary/affix-sense-lexicon.jsonl");
    baseLines = await readFixtureLines("wiktionary/composition-lexicon.jsonl");
    database = await startSempientorDatabase(
      IngestionModule,
      MorphemizeModule,
      DiscoverAffixesModule,
      ClusterAffixSensesModule,
      ComposeCoinagesModule,
    );
    service = database.module.get(ComposeCoinagesService);
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, morphemes, senses, pronunciations, words cascade",
    );
    await ingestLines(database, [...wordLines, ...baseLines]);
    await morphemizeLines(database, wordLines);
    await addSingWord(database.dataSource);
    await database.module.get(DiscoverAffixesService).discoverAffixes();

    await placeSenses(database, MODEL, (lemma, position) =>
      vectorOf(directionOf(lemma, position), position),
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: MODEL,
      minimumWords: 1,
    });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  /** The readings of the survey spelled `form`, each with its parts in word order. */
  async function readingsOf(
    surveyId: string,
    form: string,
  ): Promise<
    {
      matches: boolean;
      parts: { form: string; kind: string; sensed: boolean }[];
      wordId: null | string;
    }[]
  > {
    const rows = await database.dataSource.query<
      {
        id: string;
        matches: boolean;
        wordId: null | string;
      }[]
    >(
      `select id, part_of_speech_matches as matches, word_id as "wordId"
         from coinages where survey_id = $1 and form = $2 order by parts_key`,
      [surveyId, form],
    );
    const readings = [];

    for (const row of rows) {
      const parts = await database.dataSource.query<
        { form: string; kind: string; sensed: boolean }[]
      >(
        `select m.form, m.kind::text as kind, p.sense_id is not null as sensed
           from coinage_parts p join morphemes m on m.id = p.morpheme_id
          where p.coinage_id = $1 order by p.position`,
        [row.id],
      );

      readings.push({ matches: row.matches, parts, wordId: row.wordId });
    }

    return readings;
  }

  /** The forms of the survey's readings, sorted and distinct. */
  async function forms(surveyId: string): Promise<string[]> {
    const rows = await database.dataSource.query<{ form: string }[]>(
      "select distinct form from coinages where survey_id = $1 order by form",
      [surveyId],
    );

    return rows.map(({ form }) => form);
  }

  it("composes a reading of every affix sense on every root that is a word", async () => {
    expect.hasAssertions();

    const summary = await service.composeCoinages();
    const [count] = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from coinages where survey_id = $1",
      [summary.surveyId],
    );

    expect(summary.coinagesCreated).toBe(Number(count?.count));
    expect(summary.coinagesTotal).toBe(summary.coinagesCreated);
    expect(summary.coinagesTotal).toBeGreaterThan(0);
    await expect(forms(summary.surveyId)).resolves.toStrictEqual(
      expect.arrayContaining(["unkind", "unwrap", "singer", "newer"]),
    );
  });

  it("records the sense on the affix part and none on the root, in word order", async () => {
    expect.hasAssertions();

    const { surveyId } = await service.composeCoinages();
    const unkind = await readingsOf(surveyId, "unkind");
    const singer = await readingsOf(surveyId, "singer");

    expect(unkind.length).toBeGreaterThan(0);
    expect(unkind.map(({ parts }) => parts)).toStrictEqual(
      unkind.map(() => [
        { form: "un", kind: "prefix", sensed: true },
        { form: "kind", kind: "root", sensed: false },
      ]),
    );
    expect(singer.length).toBeGreaterThan(0);

    for (const { parts } of singer) {
      expect(parts).toMatchObject([
        { kind: "root", sensed: false },
        { form: "er", kind: "suffix", sensed: true },
      ]);
      expect(["sing", "singe"]).toContain(parts[0]?.form);
    }
  });

  it("stores each coinage's affix sense as the sense it ranks under", async () => {
    expect.hasAssertions();

    const { surveyId } = await service.composeCoinages();
    const rows = await database.dataSource.query<
      { lastSenseId: null | string; partSenseId: null | string }[]
    >(
      `select c.last_sense_id as "lastSenseId", p.sense_id as "partSenseId"
         from coinages c
         join coinage_parts p on p.coinage_id = c.id and p.sense_id is not null
        where c.survey_id = $1`,
      [surveyId],
    );

    expect(rows.length).toBeGreaterThan(0);
    expect(
      rows.filter(
        ({ lastSenseId, partSenseId }) => lastSenseId !== partSenseId,
      ),
    ).toStrictEqual([]);
  });

  it("flags a reading whose base part of speech the sense does not select, and drops none", async () => {
    expect.hasAssertions();

    const { surveyId } = await service.composeCoinages();
    const unkind = await readingsOf(surveyId, "unkind");

    expect(unkind.some(({ matches }) => matches)).toBe(true);
    expect(unkind.some(({ matches }) => !matches)).toBe(true);
  });

  it("links a reading spelled as a word to that word", async () => {
    expect.hasAssertions();

    const { surveyId } = await service.composeCoinages();
    const unkind = await readingsOf(surveyId, "unkind");

    expect(unkind.every(({ wordId }) => wordId !== null)).toBe(true);
  });

  it("adds nothing on a rerun and keeps one survey", async () => {
    expect.hasAssertions();

    const first = await service.composeCoinages();
    const second = await service.composeCoinages();
    const [surveys] = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from surveys",
    );

    expect(second).toStrictEqual({
      coinagesCreated: 0,
      coinagesTotal: first.coinagesTotal,
      surveyId: first.surveyId,
    });
    expect(surveys?.count).toBe("1");
  });

  it("leaves the planner counting the new survey's readings, not only those of earlier surveys", async () => {
    expect.hasAssertions();

    await service.composeCoinages({ maximumCoinagesPerSense: 1 });
    await database.dataSource.query("analyze coinages, coinage_parts");
    await service.composeCoinages();

    const [counts] = await database.dataSource.query<
      Record<
        "parts" | "plannedParts" | "plannedReadings" | "readings",
        number
      >[]
    >(
      `select (select count(*)::int from coinages) as readings,
              (select count(*)::int from coinage_parts) as parts,
              (select reltuples::int from pg_class
                where oid = 'coinages'::regclass) as "plannedReadings",
              (select reltuples::int from pg_class
                where oid = 'coinage_parts'::regclass) as "plannedParts"`,
    );

    expect(counts?.plannedReadings).toBe(counts?.readings);
    expect(counts?.plannedParts).toBe(counts?.parts);
  });

  it("composes only the affix asked for, as a survey of its own", async () => {
    expect.hasAssertions();

    const all = await service.composeCoinages();
    const only = await service.composeCoinages({ form: "er" });
    const onlyForms = await forms(only.surveyId);

    expect(only.surveyId).not.toBe(all.surveyId);
    expect(onlyForms).toStrictEqual(expect.arrayContaining(["singer"]));
    expect(onlyForms).not.toContain("unkind");
  });

  it("finds the survey whatever order its parameters are stored in", async () => {
    expect.hasAssertions();

    const [row] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters)
       values ('morphological', '{"minimumProductivity":1,"maximumCoinagesPerSense":50000,"language":"en","form":"un"}') returning id`,
    );
    const { surveyId } = await service.composeCoinages({
      form: "un",
      language: "en",
    });

    expect(surveyId).toBe(row?.id);
  });

  it("records the limits as the survey's parameters, one survey per set of limits", async () => {
    expect.hasAssertions();

    const first = await service.composeCoinages();
    const capped = await service.composeCoinages({
      maximumCoinagesPerSense: 2,
    });
    const [row] = await database.dataSource.query<{ parameters: unknown }[]>(
      "select parameters from surveys where id = $1",
      [capped.surveyId],
    );

    expect(row?.parameters).toStrictEqual({
      language: "en",
      maximumCoinagesPerSense: 2,
      minimumProductivity: 1,
    });
    expect(capped.surveyId).not.toBe(first.surveyId);
    expect(capped.coinagesTotal).toBeLessThan(first.coinagesTotal);
  });

  it("rejects limits that are not positive whole numbers", async () => {
    await expect(
      service.composeCoinages({ minimumProductivity: 0.5 }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      service.composeCoinages({ maximumCoinagesPerSense: 0 }),
    ).rejects.toBeInstanceOf(ZodError);
  });

  it("rejects an unknown input field", async () => {
    await expect(
      service.composeCoinages({ unknown: true } as never),
    ).rejects.toBeInstanceOf(ZodError);
  });
});
