import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { createMock } from "@golevelup/ts-vitest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  CheckpointerModule,
  DailyQuotaExhaustedError,
  GraphRunsService,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  type DataSource,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  clusterAffixSenses,
  splitWordsByAffix,
} from "../../../testing/affixes";
import {
  directionOf,
  vectorOf,
  WIDTH,
} from "../../../testing/controlled-directions";
import { forgetRuns } from "../../../testing/forget-runs";
import { removeLineFiles, writeStreamFile } from "../../../testing/line-files";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../core/modules/ingestion/ingestion.service";
import { VectorsService } from "../embed-senses/modules/vectors/vectors.service";
import { NO_USAGE } from "../model/model.constants";
import { MissingCapturedResponseError } from "../model/modules/deterministic-model/deterministic-model.constants";
import { DeterministicModelService } from "../model/modules/deterministic-model/deterministic-model.service";

import { MAX_DEFINITION_LENGTH } from "./induce-definitions.constants";
import { InduceDefinitionsService } from "./induce-definitions.service";
import { ClusterAffixSensesModule } from "./modules/cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "./modules/cluster-affix-senses/cluster-affix-senses.service";

import type { Model, ModelResult } from "../model/model.types";
import type { AffixEvidence } from "./induce-definitions.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

/**
 * The deterministic model that records each prompt it is asked and can refuse
 * with a spent quota from a given call on.
 */
class RecordingModel implements Model {
  constructor(
    private readonly base: Model,
    private readonly quotaAfterCalls = Number.POSITIVE_INFINITY,
    private readonly fallback?: string,
  ) {}

  readonly prompts: string[] = [];

  /** The wrapped model's embedding model. */
  get embeddingModel(): string {
    return this.base.embeddingModel;
  }

  /** The wrapped model's embedding version. */
  get embeddingVersion(): string {
    return this.base.embeddingVersion;
  }

  /** The wrapped model's generation model. */
  get generationModel(): string {
    return this.base.generationModel;
  }

  /** The wrapped model's generation version. */
  get generationVersion(): string {
    return this.base.generationVersion;
  }

  /** Embeds with the wrapped model. */
  async embed(
    texts: string[],
    options?: { dimensions?: number },
  ): ReturnType<Model["embed"]> {
    return this.base.embed(texts, options);
  }

  /** Generates text with the wrapped model. */
  async generate(
    tier: InferenceTier,
    prompt: string,
  ): ReturnType<Model["generate"]> {
    return this.base.generate(tier, prompt);
  }

  /** Answers a structured request from the wrapped model, then the fallback; refuses with a spent quota past its limit. */
  async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    if (this.prompts.length >= this.quotaAfterCalls) {
      throw new DailyQuotaExhaustedError(1);
    }

    this.prompts.push(prompt);

    try {
      return await this.base.generateStructured(tier, schema, prompt);
    } catch (error) {
      if (
        this.fallback === undefined ||
        !(error instanceof MissingCapturedResponseError)
      ) {
        throw error;
      }

      return {
        output: schema.parse({ definition: this.fallback }),
        usage: NO_USAGE,
      };
    }
  }
}

// The prompt and gloss helpers read no dependency, so mocks stand in for them.
const prompts = new InduceDefinitionsService(
  createMock<DataSource>(),
  createMock<Model>(),
  createMock<GraphRunsService>(),
  createMock<ClusterAffixSensesService>(),
);

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../testing/fixtures/wiktionary/affix-sense-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const EMBEDDING_MODEL = "test/controlled-directions";

/** The words of the reversive sense, in prompt order. */
const REVERSIVE_WORDS = ["unclear", "undo", "unfold", "unwrap"];

/** The words of the negative sense, in prompt order. */
const NEGATIVE_WORDS = ["unfair", "unhappy", "unkind"];

/** A stored sense of `un-` as the database holds it. */
interface Stored {
  definition: null | string;
  id: string;
  inducedModel: null | string;
  inducedVersion: null | string;
  position: number;
}

describe(InduceDefinitionsService, () => {
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let evidence: { negative: AffixEvidence; reversive: AffixEvidence };
  let lines: string[];
  let responses: Record<string, unknown>;
  let senseIds: { id: string; lemma: string; position: number }[];

  /** The stream of fixture lines. */
  function stream(): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

  /** The genuine evidence for an `un-` sense: its words with the gloss of the sense each used. */
  async function evidenceFor(
    lemmas: string[],
    shown = lemmas.length,
  ): Promise<AffixEvidence> {
    const rows = await database.dataSource.query<
      { gloss: string; lemma: string; partOfSpeech: string }[]
    >(
      `select w.lemma, w.part_of_speech as "partOfSpeech", s.gloss
         from morpheme_sense_members t
         join word_morphemes l on l.id = t.word_morpheme_id
         join words w on w.id = l.word_id
         join senses s on s.id = t.word_sense_id
        where w.lemma = any($1::text[]) order by w.lemma, s.position`,
      [lemmas],
    );

    return {
      form: "un",
      kind: "prefix",
      totalWords: lemmas.length,
      words: lemmas.slice(0, shown).map((lemma) => {
        const own = rows.filter((row) => row.lemma === lemma);

        return {
          glosses: own.map(({ gloss }) => prompts.shortenGloss(gloss)),
          lemma,
          partOfSpeech: own[0]?.partOfSpeech ?? "",
        };
      }),
    };
  }

  /** A service over the real database that asks `model`. */
  function serviceWith(model: Model): InduceDefinitionsService {
    return new InduceDefinitionsService(
      database.dataSource,
      model,
      database.module.get(GraphRunsService),
      database.module.get(ClusterAffixSensesService),
    );
  }

  /** A deterministic model that replays `responses` as they stand at each call, answering others with `fallback`. */
  function recording(
    quotaAfterCalls?: number,
    fallback?: string,
  ): RecordingModel {
    return new RecordingModel(
      new DeterministicModelService({ responses }),
      quotaAfterCalls,
      fallback,
    );
  }

  /** A model whose requests time out: those for `prompt`, or all of them. */
  function timingOut(prompt?: string): RecordingModel {
    const model = recording();
    const ask = model.generateStructured.bind(model);

    model.generateStructured = async (tier, schema, asked) => {
      if (prompt === undefined || asked === prompt) {
        throw new DOMException("The operation timed out", "TimeoutError");
      }

      return ask(tier, schema, asked);
    };

    return model;
  }

  /** Splits the three negative words on one more prefix, narrower than `un-`, as split `split`. */
  async function addPrefix(form: string, split: number): Promise<void> {
    await database.dataSource.query(
      `insert into morphemes (language, form, kind, word_count)
       values ('en', $1, 'prefix', 3)`,
      [form],
    );
    await database.dataSource.query(
      `insert into word_morphemes (word_id, split, position, morpheme_id)
       select m.word_id, $2, m.position,
              case m.position when 0 then (select id from morphemes where form = $1) else m.morpheme_id end
         from word_morphemes m join words w on w.id = m.word_id
        where w.lemma in ('unfair', 'unhappy', 'unkind') and m.split = 0`,
      [form, split],
    );
  }

  /** The stored senses of `un-`, in position order. */
  async function storedUn(): Promise<Stored[]> {
    return database.dataSource.query<Stored[]>(
      `select s.id, s.position, s.definition, s.induced_model as "inducedModel",
              s.induced_version as "inducedVersion"
         from morpheme_senses s join morphemes e on e.id = s.morpheme_id
        where e.form = 'un' and e.kind = 'prefix' order by s.position`,
    );
  }

  /** The structure a model returns for a definition; anything else passes through. */
  function reply(answer: unknown): unknown {
    return typeof answer === "string" ? { definition: answer } : answer;
  }

  /** Captures a response for each `un-` sense's exact prompt. */
  function capture(reversive: unknown, negative: unknown): void {
    responses[prompts.definitionPrompt(evidence.reversive)] = reply(reversive);
    responses[prompts.definitionPrompt(evidence.negative)] = reply(negative);
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    const text = await readFile(FIXTURE, "utf8");

    lines = text.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        ClusterAffixSensesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table senses, pronunciations, words cascade",
    );
    await forgetRuns(database);
    await database.module
      .get(IngestionService)
      .ingestFile(await writeStreamFile(stream(), "jsonl"));
    await splitWordsByAffix(database.dataSource, [
      ["un", "prefix"],
      ["er", "suffix"],
    ]);
    senseIds = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
        order by w.lemma, s.position`,
    );

    // Hand-built vectors are the disclosed test input that makes two clusters.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senseIds.map(({ id }) => id),
        senseIds.map(({ lemma, position }) =>
          vectorsService.vectorLiteral(
            vectorOf(directionOf(lemma, position), position),
          ),
        ),
        EMBEDDING_MODEL,
      ],
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: EMBEDDING_MODEL,
      form: "un",
    });

    evidence = {
      negative: await evidenceFor(NEGATIVE_WORDS),
      reversive: await evidenceFor(REVERSIVE_WORDS),
    };
    responses = {};
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("starts from two undefined senses of un-", async () => {
    expect.hasAssertions();

    const stored = await storedUn();

    expect(stored.map(({ definition }) => definition)).toStrictEqual([
      null,
      null,
    ]);
  });

  it("defines each cluster from its own words and glosses and records what wrote it", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const model = recording();
    const summary = await serviceWith(model).induceDefinitions({ form: "un" });
    const stored = await storedUn();

    expect(summary).toStrictEqual({
      failures: [],
      finished: true,
      induced: 2,
      model: "deterministic/replay",
      morphemes: 1,
      quotaExhausted: false,
      resumed: false,
      skipped: 0,
      version: "deterministic-v1+prompt-2",
    });
    expect(
      stored.map(({ definition, inducedModel, inducedVersion }) => [
        definition,
        inducedModel,
        inducedVersion,
      ]),
    ).toStrictEqual([
      [
        "reverses an action",
        "deterministic/replay",
        "deterministic-v1+prompt-2",
      ],
      ["not", "deterministic/replay", "deterministic-v1+prompt-2"],
    ]);

    // Position 0 is the reversive cluster, asked first; each prompt holds only its own words.
    const [reversive, negative] = model.prompts;

    for (const lemma of REVERSIVE_WORDS) {
      expect(reversive).toContain(`- ${lemma} (`);
      expect(negative).not.toContain(`- ${lemma} (`);
    }

    for (const lemma of NEGATIVE_WORDS) {
      expect(negative).toContain(`- ${lemma} (`);
      expect(reversive).not.toContain(`- ${lemma} (`);
    }

    expect(reversive).toContain("(4 of 4)");
    expect(negative).toContain("(3 of 3)");
  });

  it("writes the senses, members and parts of speech of a morpheme with no senses", async () => {
    expect.hasAssertions();

    // The reversive words' roots are spelled as a noun's word, the negative words' as an adjective's.
    await database.dataSource.query(
      `update morphemes r set word_id = (select id from words where lemma = x.lemma)
         from (values ('clear', 'singer'), ('do', 'singer'), ('fold', 'singer'),
                      ('wrap', 'singer'), ('fair', 'newer'), ('happy', 'newer'),
                      ('kind', 'newer')) as x(stem, lemma)
        where r.kind = 'root' and r.form = x.stem`,
    );
    capture("reverses an action", "not");

    await serviceWith(recording()).induceDefinitions({ form: "un" });

    await expect(
      database.dataSource.query(
        `select s.position, s.definition, s.selected_parts_of_speech as parts,
                e.form, e.in_wiktionary as attested,
                (select count(*) from morpheme_sense_members t
                  where t.sense_id = s.id and t.word_morpheme_id is not null)::int as members,
                (select count(*) from word_morphemes l where l.morpheme_id = e.id)::int as links,
                s.embedding is not null as centroid
           from morpheme_senses s
           join morphemes e on e.id = s.morpheme_id
          order by s.position`,
      ),
    ).resolves.toStrictEqual([
      {
        attested: false,
        centroid: true,
        definition: "reverses an action",
        form: "un",
        links: 7,
        members: 4,
        parts: ["noun"],
        position: 0,
      },
      {
        attested: false,
        centroid: true,
        definition: "not",
        form: "un",
        links: 7,
        members: 3,
        parts: ["adj"],
        position: 1,
      },
    ]);
  });

  it("shows each word's glosses from the sense it used, not its first senses", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const model = recording();

    await serviceWith(model).induceDefinitions({ form: "un" });

    const [reversive] = model.prompts;
    const unfold = await database.dataSource.query<
      { chosen: boolean; gloss: string }[]
    >(
      `select s.gloss, s.id in (select t.word_sense_id from morpheme_sense_members t) as chosen
         from senses s join words w on w.id = s.word_id
        where w.lemma = 'unfold' order by s.position`,
    );
    const used = unfold.find(({ chosen }) => chosen);
    const unused = unfold.find(({ chosen }) => !chosen);

    expect(reversive).toContain(prompts.shortenGloss(used?.gloss ?? ""));
    expect(reversive).not.toContain(prompts.shortenGloss(unused?.gloss ?? ""));
  });

  it("leaves a sense that another run defined meanwhile, counting it skipped, not induced", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const model = recording();
    const ask = model.generateStructured.bind(model);
    let first = true;

    model.generateStructured = async (tier, schema, prompt) => {
      if (first) {
        first = false;
        await database.dataSource.query(
          `update morpheme_senses set definition = 'defined elsewhere' where position = 0`,
        );
      }

      return ask(tier, schema, prompt);
    };

    const summary = await serviceWith(model).induceDefinitions({ form: "un" });

    expect(summary).toMatchObject({ induced: 1, skipped: 1 });
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "defined elsewhere", inducedModel: null },
      { definition: "not" },
    ]);
  });

  it("skips senses that have a definition, and reports how many", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");
    await serviceWith(recording()).induceDefinitions({ form: "un" });

    const model = recording();
    const summary = await serviceWith(model).induceDefinitions({ form: "un" });

    expect(model.prompts).toStrictEqual([]);
    expect(summary).toMatchObject({ induced: 0, model: null, skipped: 2 });
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "reverses an action" },
      { definition: "not" },
    ]);
  });

  it("re-induces every sense when forced", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");
    await serviceWith(recording()).induceDefinitions({ form: "un" });
    capture("undoes the action", "the opposite of");

    const summary = await serviceWith(recording()).induceDefinitions({
      force: true,
      form: "un",
    });

    expect(summary).toMatchObject({ induced: 2, skipped: 0 });
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "undoes the action" },
      { definition: "the opposite of" },
    ]);
  });

  it("counts an empty, overlong or malformed definition as a failure and writes none of them", async () => {
    expect.hasAssertions();

    capture("   ", "x".repeat(MAX_DEFINITION_LENGTH + 1));

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(summary.induced).toBe(0);
    expect(
      summary.failures.map(({ position, reason }) => [position, reason]),
    ).toStrictEqual([
      [0, "The definition is empty"],
      [1, `The definition is longer than ${MAX_DEFINITION_LENGTH} characters`],
    ]);

    capture({ definition: 5 }, {});

    const malformed = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(malformed.failures[0]?.reason).toBe(
      "The model's response did not match the schema",
    );
    await expect(storedUn()).resolves.toMatchObject([
      { definition: null, inducedModel: null },
      { definition: null, inducedModel: null },
    ]);
  });

  it("writes the good definitions beside a failure and retries the failed sense next run", async () => {
    expect.hasAssertions();

    capture("reverses an action", "");

    const first = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(first).toMatchObject({ induced: 1, skipped: 0 });
    expect(first.failures).toHaveLength(1);

    capture("reverses an action", "not");

    const second = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(second).toMatchObject({ failures: [], induced: 1, skipped: 1 });
  });

  it("stops at a spent quota without writing that morpheme, then resumes at it and never induces an earlier one twice", async () => {
    expect.hasAssertions();

    // A second prefix on three of the words, narrower than un-, so it comes after it.
    await addPrefix("dis", 5);
    capture("reverses an action", "not");

    const stopped = await serviceWith(recording(2, "less")).induceDefinitions();

    expect(stopped).toMatchObject({
      finished: false,
      induced: 2,
      morphemes: 1,
      quotaExhausted: true,
      resumed: false,
    });
    await expect(
      database.dataSource.query(
        `select e.form, s.definition from morpheme_senses s
           join morphemes e on e.id = s.morpheme_id order by e.form, s.position`,
      ),
    ).resolves.toStrictEqual([
      { definition: "reverses an action", form: "un" },
      { definition: "not", form: "un" },
    ]);

    const resumed = recording(undefined, "less");
    const finished = await serviceWith(resumed).induceDefinitions();

    expect(finished).toMatchObject({
      finished: true,
      induced: 1,
      quotaExhausted: false,
      resumed: true,
    });
    expect(resumed.prompts).toHaveLength(1);
    expect(resumed.prompts[0]).toContain("dis-");
    await expect(
      database.dataSource.query(
        `select e.form, s.definition from morpheme_senses s
           join morphemes e on e.id = s.morpheme_id order by e.form, s.position`,
      ),
    ).resolves.toStrictEqual([
      { definition: "less", form: "dis" },
      { definition: "reverses an action", form: "un" },
      { definition: "not", form: "un" },
    ]);
  });

  it("skips a sense whose requests keep timing out, writes the others and finishes", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const summary = await serviceWith(
      timingOut(prompts.definitionPrompt(evidence.reversive)),
    ).induceDefinitions({ form: "un" });

    expect(summary).toMatchObject({ finished: true, induced: 1, morphemes: 1 });
    expect(
      summary.failures.map(({ position, reason }) => [position, reason]),
    ).toStrictEqual([[0, "The model kept timing out"]]);
    await expect(storedUn()).resolves.toMatchObject([
      { definition: null },
      { definition: "not" },
    ]);
  });

  it("stops after five timeouts in a row across morphemes, leaving the last to resume", async () => {
    expect.hasAssertions();

    // Three more prefixes of one sense each, so un-'s two senses and theirs make five.
    for (const [index, form] of ["dis", "mis", "non"].entries()) {
      await addPrefix(form, 5 + index);
    }

    await expect(serviceWith(timingOut()).induceDefinitions()).rejects.toThrow(
      "timed out",
    );

    const resumed = recording(undefined, "less");
    const summary = await serviceWith(resumed).induceDefinitions();

    expect(summary).toMatchObject({
      finished: true,
      induced: 1,
      resumed: true,
    });
    expect(resumed.prompts).toHaveLength(1);
  });

  it("keeps a morpheme's finished definitions when the quota is spent partway, and asks only for the rest", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const stopped = await serviceWith(recording(1)).induceDefinitions({
      form: "un",
    });

    expect(stopped).toMatchObject({
      finished: false,
      induced: 1,
      morphemes: 0,
      quotaExhausted: true,
    });
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "reverses an action" },
      { definition: null },
    ]);

    const model = recording();
    const resumed = await serviceWith(model).induceDefinitions({ form: "un" });

    expect(resumed).toMatchObject({ finished: true, induced: 1, skipped: 1 });
    expect(model.prompts).toStrictEqual([
      prompts.definitionPrompt(evidence.negative),
    ]);
  });

  it("keys the run by the embedding model it resolved, so a run without the flag resumes under it", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const stopped = await serviceWith(recording(1)).induceDefinitions({
      form: "un",
    });

    expect(stopped).toMatchObject({ quotaExhausted: true, resumed: false });

    const resumed = await serviceWith(recording()).induceDefinitions({
      embeddingModel: EMBEDDING_MODEL,
      form: "un",
    });

    expect(resumed).toMatchObject({ finished: true, resumed: true });
  });

  it("takes --limit as the most morphemes in a run", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const summary = await serviceWith(recording()).induceDefinitions({
      limit: 1,
    });

    expect(summary).toMatchObject({
      finished: false,
      induced: 2,
      morphemes: 1,
    });
  });

  it("shows no more words than asked and says how many there are", async () => {
    expect.hasAssertions();

    const shown = await evidenceFor(REVERSIVE_WORDS, 2);

    responses[prompts.definitionPrompt({ ...shown, totalWords: 4 })] =
      reply("reverses");
    responses[
      prompts.definitionPrompt({
        ...(await evidenceFor(NEGATIVE_WORDS, 2)),
        totalWords: 3,
      })
    ] = reply("not");

    const model = recording();
    const summary = await serviceWith(model).induceDefinitions({
      exampleWords: 2,
      form: "un",
    });

    expect(summary.induced).toBe(2);
    expect(model.prompts[0]).toContain("(2 of 4)");
    expect(model.prompts[0]).not.toContain("- unfold (");
  });

  it("finishes at once, needing no model, when no morpheme matches", async () => {
    expect.hasAssertions();

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "nothing",
    });

    expect(summary).toStrictEqual({
      failures: [],
      finished: true,
      induced: 0,
      model: null,
      morphemes: 0,
      quotaExhausted: false,
      resumed: false,
      skipped: 0,
      version: null,
    });
  });

  it("finishes at once, needing no model, when no sense has an embedding", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update senses set embedding = null, embedding_model = null",
    );

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(summary).toMatchObject({ finished: true, induced: 0, model: null });
  });

  it("counts no morpheme that clustering leaves alone for want of an embedding", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null
         from words w where w.id = senses.word_id and w.lemma like 'un%'`,
    );

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(summary).toMatchObject({ finished: true, induced: 0, morphemes: 0 });
  });

  it("asks for an embedding model when the senses were embedded by several", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update senses set embedding_model = 'other/model' where id = $1",
      [senseIds[0]?.id],
    );

    await expect(
      serviceWith(recording()).induceDefinitions({ form: "un" }),
    ).rejects.toThrow("pass --embedding-model to choose one");
  });

  it("induces only the morphemes of the kind it is given", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "un",
      kind: "prefix",
    });

    expect(summary).toMatchObject({ finished: true, induced: 2 });
  });

  it("refuses unknown or invalid input", async () => {
    expect.hasAssertions();

    const service = serviceWith(recording());

    await expect(
      service.induceDefinitions({ exampleWords: 0 }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.induceDefinitions({ surprise: true } as never),
    ).rejects.toThrow(ZodError);
  });
});
