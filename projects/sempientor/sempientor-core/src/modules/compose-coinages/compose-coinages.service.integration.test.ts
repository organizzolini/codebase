import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { clusterAffixSenses } from "../../../testing/affixes";
import { removeLineFiles, writeStreamFile } from "../../../testing/line-files";
import { addSingWord } from "../../../testing/review-survey";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../core/modules/ingestion/ingestion.service";
import { MorphemizeModule } from "../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../core/modules/morphemize/morphemize.service";
import { DiscoverAffixesModule } from "../discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../discover-affixes/discover-affixes.service";
import { VectorsService } from "../embed-senses/modules/vectors/vectors.service";
import { ClusterAffixSensesModule } from "../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service";

import { ComposeCoinagesModule } from "./compose-coinages.module";
import { ComposeCoinagesService } from "./compose-coinages.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../testing/fixtures/wiktionary/affix-sense-lexicon.jsonl",
);

/** The genuine entries of five bases: fair, kind, new, wrap and singe. */
const BASES_FIXTURE = path.join(
  import.meta.dirname,
  "../../../testing/fixtures/wiktionary/composition-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

// Each direction owns two dimensions, so directions are exactly orthogonal.
/** The first dimension each direction owns. */
const AXES = {
  agentive: 4,
  comparative: 3,
  negative: 0,
  other: 2,
  reversive: 1,
} as const;

/** A direction of meaning the test places a sense in. */
type Direction = keyof typeof AXES;

/** The direction a fixture sense is placed in, by word and sense position. */
function directionOf(lemma: string, position: number): Direction {
  switch (lemma) {
    case "newer": {
      return "comparative";
    }
    case "singer": {
      return "agentive";
    }
    case "unclear":
    case "undo": {
      return "reversive";
    }
    case "unfold": {
      return position < 2 ? "reversive" : "other";
    }
    case "unkind": {
      return position < 2 ? "negative" : "reversive";
    }
    case "unwrap": {
      return position < 2 ? "reversive" : "negative";
    }
    default: {
      return "negative";
    }
  }
}

/** A vector pointing along a direction, varied a little by `variation`. */
function vectorOf(direction: Direction, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[AXES[direction]] = 1;
  vector[AXES[direction] + 10] = 0.05 * variation;

  return vector;
}

describe(ComposeCoinagesService, () => {
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let service: ComposeCoinagesService;
  let wordLines: string[];
  let baseLines: string[];

  /** The stream of `lines`. */
  function stream(lines: string[]): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    const words = await readFile(WORDS_FIXTURE, "utf8");
    const bases = await readFile(BASES_FIXTURE, "utf8");

    wordLines = words.split("\n").filter(Boolean);
    baseLines = bases.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ClusterAffixSensesModule,
        ComposeCoinagesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ComposeCoinagesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, morphemes, senses, pronunciations, words cascade",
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
          .map((vector) => vectorsService.vectorLiteral(vector)),
        MODEL,
      ],
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: MODEL,
      minimumWords: 1,
    });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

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
