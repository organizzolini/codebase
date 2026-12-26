import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  CheckpointerModule,
  DailyQuotaExhaustedError,
  GraphRunsService,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { forgetRuns } from "../../../testing/forget-runs";
import { removeLineFiles, writeStreamFile } from "../../../testing/line-files";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../core/modules/ingestion/ingestion.service";
import { MODEL } from "../model/model.constants";
import { DeterministicModelService } from "../model/modules/deterministic-model/deterministic-model.service";
import { RetrievalQualityService } from "../model/modules/retrieval-quality/retrieval-quality.service";

import { EmbeddingWidthError } from "./embed-senses.constants";
import { EmbedSensesService } from "./embed-senses.service";
import { VectorsService } from "./modules/vectors/vectors.service";

import type { Model, ModelResult } from "../model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon slice whose senses the run embeds. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../testing/fixtures/wiktionary/english-lexicon.jsonl",
);

/** The senses per request that makes the fixture take several requests. */
const SMALL_BATCH = 10;

/** The model every healthy run embeds with. */
const BASE_MODEL = "deterministic/text-hash";

/** How a scripted model departs from the deterministic one it wraps. */
interface Script {
  /** Refuse from this call number on with this error. */
  readonly failure?: { afterCalls: number; error: Error };

  /** Return vectors of this width whatever is asked. */
  readonly width?: number;
}

/** One embedded sense as the database holds it. */
interface StoredSense {
  dimensions: null | number;
  document: string;
  model: null | string;
  vector: null | string;
  version: null | string;
}

/**
 * The deterministic model under another id, to stand for a replaced model, a
 * spent quota, a dropped connection or a model that returns the wrong width.
 */
class ScriptedModel implements Model {
  constructor(
    private readonly base: Model,
    readonly embeddingModel: string,
    private readonly script: Script = {},
  ) {}

  calls = 0;

  get embeddingVersion(): string {
    return this.base.embeddingVersion;
  }

  get generationModel(): string {
    return this.base.generationModel;
  }

  get generationVersion(): string {
    return this.base.generationVersion;
  }

  async embed(
    texts: string[],
    options?: { dimensions?: number },
  ): ReturnType<Model["embed"]> {
    if (this.script.failure && this.calls >= this.script.failure.afterCalls) {
      throw this.script.failure.error;
    }

    this.calls += 1;

    const dimensions = this.script.width ?? options?.dimensions;

    return this.base.embed(
      texts,
      dimensions === undefined ? {} : { dimensions },
    );
  }

  async generate(
    tier: InferenceTier,
    prompt: string,
  ): ReturnType<Model["generate"]> {
    return this.base.generate(tier, prompt);
  }

  async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    return this.base.generateStructured(tier, schema, prompt);
  }
}

describe(EmbedSensesService, () => {
  let retrievalQualityService: RetrievalQualityService;
  let deterministicModelService: DeterministicModelService;

  let base: Model;
  let database: DatabaseTestingModule;
  let embedSenses: EmbedSensesService;
  let graphRuns: GraphRunsService;
  let senseCount: number;

  /** A service over the real database that embeds with `model`. */
  function serviceWith(model: Model): EmbedSensesService {
    return new EmbedSensesService(
      database.dataSource,
      model,
      graphRuns,
      new VectorsService(),
    );
  }

  /** Every sense with its embedding columns, by id. */
  async function storedSenses(): Promise<Map<string, StoredSense>> {
    const rows = await database.dataSource.query<
      (StoredSense & { id: string })[]
    >(
      `select s.id, w.lemma || ' (' || w.part_of_speech || '): ' || s.gloss as document,
              s.embedding::text as vector, s.embedding_model as model,
              s.embedding_dimensions as dimensions, s.embedding_version as version
         from senses s join words w on w.id = s.word_id`,
    );

    return new Map(rows.map(({ id, ...row }) => [id, row]));
  }

  /** The ids of the first `count` senses in id order. */
  async function firstIds(count: number, offset = 0): Promise<string[]> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      "select id from senses order by id offset $1 limit $2",
      [offset, count],
    );

    return rows.map(({ id }) => id);
  }

  /** How many senses carry exactly this model. */
  async function countModel(model: string): Promise<number> {
    const rows = await database.dataSource.query<{ count: string }[]>(
      "select count(*) as count from senses where embedding_model = $1",
      [model],
    );

    return Number(rows[0]?.count);
  }

  /** Splits the word on a suffix of that many words, creating the morpheme when it is new. */
  async function bearMorpheme(
    wordId: string,
    form: string,
    wordCount: number,
  ): Promise<void> {
    await database.dataSource.query(
      `with morpheme as (
         insert into morphemes (form, kind, language, word_count, in_wiktionary)
         values ($1, 'suffix', 'en', $2, true)
         on conflict on constraint morphemes_natural_key
         do update set word_count = excluded.word_count
         returning id)
       insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
       select $3, (select coalesce(max(split) + 1, 0) from word_morphemes where word_id = $3), 0, id, true
         from morpheme`,
      [form, wordCount, wordId],
    );
  }

  /** The ids of the senses of the words, in id order. */
  async function sensesOf(wordIds: string[]): Promise<string[]> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      "select id from senses where word_id = any($1::uuid[]) order by id",
      [wordIds],
    );

    return rows.map(({ id }) => id);
  }

  /** The ids of the senses carrying the configured model. */
  async function embeddedIds(): Promise<string[]> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      "select id from senses where embedding_model = $1 order by id",
      [BASE_MODEL],
    );

    return rows.map(({ id }) => id);
  }

  beforeAll(async () => {
    ({ instance: retrievalQualityService } = await buildTestingModule(
      RetrievalQualityService,
      { providers: [VectorsService, { provide: MODEL, useValue: {} }] },
    ));
    ({ instance: deterministicModelService } = await buildTestingModule(
      DeterministicModelService,
    ));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    base = new DeterministicModelService();
    graphRuns = database.module.get(GraphRunsService);
    embedSenses = serviceWith(base);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table morphemes, word_morphemes, senses, pronunciations, words cascade",
    );
    await forgetRuns(database);

    const text = await readFile(FIXTURE, "utf8");
    const lines = text.split("\n").filter(Boolean);

    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          Readable.from(lines.map((line) => `${line}\n`)),
          "jsonl",
        ),
      );
    const stored = await storedSenses();

    senseCount = stored.size;
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("embeds every sense from its word, part of speech and gloss and records what made the vector", async () => {
    expect.hasAssertions();

    const summary = await embedSenses.embedSenses();
    const stored = await storedSenses();
    const senses = [...stored.values()];

    expect(senseCount).toBeGreaterThan(40);
    expect(summary).toStrictEqual({
      batches: 1,
      dimensions: 4096,
      embedded: senseCount,
      finished: true,
      model: BASE_MODEL,
      quotaExhausted: false,
      resumed: false,
      skipped: 0,
      version: "deterministic-v1",
    });

    for (const sense of senses) {
      const stored = (sense.vector ?? "").slice(1, -1).split(",").map(Number);

      expect(stored).toHaveLength(4096);
      // halfvec keeps about three significant digits, so the direction is what matches.
      expect(
        retrievalQualityService.cosineSimilarity(
          stored,
          deterministicModelService.hashVector(sense.document, 4096),
        ),
      ).toBeGreaterThan(0.9999);
      expect(sense).toMatchObject({
        dimensions: 4096,
        model: BASE_MODEL,
        version: "deterministic-v1",
      });
    }
  });

  it("sends the senses in requests of the batch size, each written before the next", async () => {
    expect.hasAssertions();

    const embed = vi.spyOn(base, "embed");
    const summary = await embedSenses.embedSenses({ batchSize: SMALL_BATCH });

    expect(summary.batches).toBe(Math.ceil(senseCount / SMALL_BATCH));
    expect(embed.mock.calls.map(([texts]) => texts.length)).toStrictEqual([
      ...Array.from(
        { length: Math.floor(senseCount / SMALL_BATCH) },
        () => SMALL_BATCH,
      ),
      ...(senseCount % SMALL_BATCH === 0 ? [] : [senseCount % SMALL_BATCH]),
    ]);
    expect(
      embed.mock.calls.every(([, options]) => options?.dimensions === 4096),
    ).toBe(true);

    embed.mockRestore();
  });

  it("embeds nothing on a rerun, because every sense already has the configured model and dimensions", async () => {
    expect.hasAssertions();

    await embedSenses.embedSenses();

    const embed = vi.spyOn(base, "embed");
    const summary = await embedSenses.embedSenses();

    expect(summary).toMatchObject({
      batches: 0,
      embedded: 0,
      finished: true,
      quotaExhausted: false,
      resumed: false,
      skipped: senseCount,
    });
    expect(embed).not.toHaveBeenCalled();

    embed.mockRestore();
  });

  it("re-embeds only the senses whose model or dimensions differ from the configured ones", async () => {
    expect.hasAssertions();

    await embedSenses.embedSenses();

    const retired = await firstIds(5);
    const narrower = await firstIds(3, 5);

    await database.dataSource.query(
      "update senses set embedding_model = 'retired/model' where id = any($1::uuid[])",
      [retired],
    );
    await database.dataSource.query(
      "update senses set embedding_dimensions = 2048 where id = any($1::uuid[])",
      [narrower],
    );

    const summary = await embedSenses.embedSenses();
    const senses = await storedSenses();

    expect(summary).toMatchObject({
      batches: 1,
      embedded: 8,
      skipped: senseCount - 8,
    });
    await expect(countModel("retired/model")).resolves.toBe(0);
    expect(
      [...senses.values()].every(({ dimensions }) => dimensions === 4096),
    ).toBe(true);
  });

  it("embeds every sense again when the configured model is another one, and records it", async () => {
    expect.hasAssertions();

    await embedSenses.embedSenses();

    const replacement = new ScriptedModel(base, "deterministic/replacement");
    const summary = await serviceWith(replacement).embedSenses();

    expect(summary).toMatchObject({
      embedded: senseCount,
      model: "deterministic/replacement",
      skipped: 0,
    });
    await expect(countModel("deterministic/replacement")).resolves.toBe(
      senseCount,
    );
    await expect(countModel(BASE_MODEL)).resolves.toBe(0);
  });

  it("refuses dimensions the embedding column cannot hold, and writes nothing", async () => {
    expect.hasAssertions();
    await expect(embedSenses.embedSenses({ dimensions: 2048 })).rejects.toThrow(
      EmbeddingWidthError,
    );
    await expect(countModel(BASE_MODEL)).resolves.toBe(0);
  });

  it("refuses a model whose vectors do not fit the column, and writes nothing", async () => {
    expect.hasAssertions();

    const narrow = new ScriptedModel(base, "deterministic/narrow", {
      width: 2048,
    });

    await expect(serviceWith(narrow).embedSenses()).rejects.toThrow(
      EmbeddingWidthError,
    );
    await expect(countModel("deterministic/narrow")).resolves.toBe(0);
  });

  it("resumes after an interrupted run from the senses that still lack an embedding", async () => {
    expect.hasAssertions();

    const interrupted = new ScriptedModel(base, BASE_MODEL, {
      failure: { afterCalls: 2, error: new Error("The connection was lost.") },
    });

    await expect(
      serviceWith(interrupted).embedSenses({ batchSize: SMALL_BATCH }),
    ).rejects.toThrow("The connection was lost.");
    await expect(countModel(BASE_MODEL)).resolves.toBe(2 * SMALL_BATCH);

    const summary = await embedSenses.embedSenses({ batchSize: SMALL_BATCH });

    expect(summary).toMatchObject({
      embedded: senseCount - 2 * SMALL_BATCH,
      skipped: 2 * SMALL_BATCH,
    });
    await expect(countModel(BASE_MODEL)).resolves.toBe(senseCount);
  });

  it("stops without failing when the daily quota is spent, and a later run finishes", async () => {
    expect.hasAssertions();

    const spent = new ScriptedModel(base, BASE_MODEL, {
      failure: { afterCalls: 2, error: new DailyQuotaExhaustedError(1000) },
    });
    const summary = await serviceWith(spent).embedSenses({
      batchSize: SMALL_BATCH,
    });

    expect(summary).toMatchObject({
      batches: 2,
      embedded: 2 * SMALL_BATCH,
      quotaExhausted: true,
    });

    const resumed = await embedSenses.embedSenses({ batchSize: SMALL_BATCH });

    expect(resumed).toMatchObject({
      embedded: senseCount - 2 * SMALL_BATCH,
      quotaExhausted: false,
      skipped: 2 * SMALL_BATCH,
    });
  });

  it("resumes a quota stop from its checkpoint, so every sense is sent exactly once", async () => {
    expect.hasAssertions();

    const embed = vi.spyOn(base, "embed");
    const spent = new ScriptedModel(base, BASE_MODEL, {
      failure: { afterCalls: 2, error: new DailyQuotaExhaustedError(1000) },
    });
    const first = await serviceWith(spent).embedSenses({
      batchSize: SMALL_BATCH,
    });
    const second = await embedSenses.embedSenses({ batchSize: SMALL_BATCH });

    expect(first).toMatchObject({
      embedded: 2 * SMALL_BATCH,
      finished: false,
      quotaExhausted: true,
      resumed: false,
    });
    expect(second).toMatchObject({
      embedded: senseCount - 2 * SMALL_BATCH,
      finished: true,
      quotaExhausted: false,
      resumed: true,
      skipped: 2 * SMALL_BATCH,
    });
    expect(embed.mock.calls.flatMap(([texts]) => texts)).toHaveLength(
      senseCount,
    );

    embed.mockRestore();
  });

  it("embeds a --limit slice of the senses whose words bear the widest morphemes first, and a rerun takes the next slice from its checkpoint", async () => {
    expect.hasAssertions();

    const words = await database.dataSource.query<{ id: string }[]>(
      "select distinct word_id as id from senses order by word_id offset 5 limit 2",
    );
    const [narrow, wide] = words.map(({ id }) => id) as [string, string];

    await bearMorpheme(narrow, "ish", 5);
    await bearMorpheme(wide, "ish", 5);
    await bearMorpheme(wide, "ness", 50);

    const everything = await firstIds(senseCount);
    const ranked = [...(await sensesOf([wide])), ...(await sensesOf([narrow]))];
    const order = [
      ...ranked,
      ...everything.filter((id) => !ranked.includes(id)),
    ];
    const slice = 3;

    expect(ranked.length).toBeGreaterThan(0);

    const first = await embedSenses.embedSenses({
      batchSize: SMALL_BATCH,
      limit: slice,
    });

    expect(first).toMatchObject({
      embedded: slice,
      finished: false,
      resumed: false,
      skipped: 0,
    });
    await expect(embeddedIds()).resolves.toStrictEqual(
      order.slice(0, slice).toSorted(),
    );

    const second = await embedSenses.embedSenses({
      batchSize: SMALL_BATCH,
      limit: slice,
    });

    expect(second).toMatchObject({
      embedded: slice,
      finished: false,
      resumed: true,
      skipped: slice,
    });
    await expect(embeddedIds()).resolves.toStrictEqual(
      order.slice(0, 2 * slice).toSorted(),
    );
  });
});
