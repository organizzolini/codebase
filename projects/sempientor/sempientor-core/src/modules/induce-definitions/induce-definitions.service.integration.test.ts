import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { ClusterAffixSensesModule } from "../cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../cluster-affix-senses/cluster-affix-senses.service";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../core/modules/ingestion/ingestion.service";
import { MorphemizeModule } from "../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../core/modules/morphemize/morphemize.service";
import { DeterministicModelService } from "../deterministic-model/deterministic-model.service";
import { vectorLiteral } from "../embed-senses/embed-senses.utilities";

import {
  MAX_DEFINITION_LENGTH,
  MAX_GLOSS_LENGTH,
} from "./induce-definitions.constants";
import { InduceDefinitionsService } from "./induce-definitions.service";

import type { Model, ModelResult } from "../model/model.types";
import type { AffixEvidence } from "./induce-definitions.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const EMBEDDING_MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** The words of the reversive sense, in prompt order. */
const REVERSIVE_WORDS = ["unclear", "undo", "unfold", "unwrap"];

/** The words of the negative sense, in prompt order. */
const NEGATIVE_WORDS = ["unfair", "unhappy", "unkind"];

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

/** A stored sense of `un-` as the database holds it. */
interface Stored {
  definition: null | string;
  id: string;
  inducedModel: null | string;
  inducedVersion: null | string;
  position: number;
}

/**
 * The deterministic model that records each prompt it is asked and can refuse
 * with a spent quota from a given call on.
 */
class RecordingModel implements Model {
  constructor(
    private readonly base: Model,
    private readonly quotaAfterCalls = Number.POSITIVE_INFINITY,
  ) {}

  readonly prompts: string[] = [];

  get embeddingModel(): string {
    return this.base.embeddingModel;
  }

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
    return this.base.embed(texts, options);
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
    if (this.prompts.length >= this.quotaAfterCalls) {
      throw new DailyQuotaExhaustedError(1);
    }

    this.prompts.push(prompt);

    return this.base.generateStructured(tier, schema, prompt);
  }
}

/** The prompt the service sends for evidence, written out as the specification gives it. */
function definitionPrompt(evidence: AffixEvidence): string {
  const label =
    { prefix: `${evidence.form}-`, suffix: `-${evidence.form}` }[
      evidence.kind
    ] ?? evidence.form;

  return [
    `You are a lexicographer. Define one sense of the English ${evidence.kind} "${label}".`,
    'Say what the affix adds to a word, in the way a dictionary does, such as "one who does X" or "not X".',
    "Use at most twenty words. Do not repeat the affix, list examples or quote the words below.",
    "",
    `Words that bear this sense (${evidence.words.length} of ${evidence.totalWords}), with their dictionary glosses:`,
    ...evidence.words.map(
      ({ glosses, lemma, partOfSpeech }) =>
        `- ${lemma} (${partOfSpeech}): ${glosses.length > 0 ? glosses.join("; ") : "no gloss"}`,
    ),
  ].join("\n");
}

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

/** A gloss on one line, cut to the length the prompt shows. */
function shortenGloss(gloss: string): string {
  const line = gloss.replaceAll(/\s+/gu, " ").trim();

  return line.length > MAX_GLOSS_LENGTH
    ? `${line.slice(0, MAX_GLOSS_LENGTH - 1)}…`
    : line;
}

/** A vector pointing along a direction, varied a little by `variation`. */
function vectorOf(direction: Direction, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[AXES[direction]] = 1;
  vector[AXES[direction] + 10] = 0.05 * variation;

  return vector;
}

describe(InduceDefinitionsService, () => {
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
         join morphemization_parts p on p.id = t.morphemization_part_id
         join morphemizations m on m.id = p.morphemization_id
         join words w on w.id = m.word_id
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
          glosses: own.map(({ gloss }) => shortenGloss(gloss)),
          lemma,
          partOfSpeech: own[0]?.partOfSpeech ?? "",
        };
      }),
    };
  }

  /** A service over the real database that asks `model`. */
  function serviceWith(model: Model): InduceDefinitionsService {
    return new InduceDefinitionsService(database.dataSource, model);
  }

  /** A deterministic model that replays `responses` as they stand at each call. */
  function recording(quotaAfterCalls?: number): RecordingModel {
    return new RecordingModel(
      new DeterministicModelService({ responses }),
      quotaAfterCalls,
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
    responses[definitionPrompt(evidence.reversive)] = reply(reversive);
    responses[definitionPrompt(evidence.negative)] = reply(negative);
  }

  beforeAll(async () => {
    const text = await readFile(FIXTURE, "utf8");

    lines = text.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, MorphemizeModule, ClusterAffixSensesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table ingestion_checkpoints, morphemes, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingest({ identity: "lexicon", stream: stream() });
    await database.module
      .get(MorphemizeService)
      .morphemize({ identity: "lexicon", stream: stream() });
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
          vectorLiteral(vectorOf(directionOf(lemma, position), position)),
        ),
        EMBEDDING_MODEL,
      ],
    );
    await database.module
      .get(ClusterAffixSensesService)
      .clusterAffixSenses({ embeddingModel: EMBEDDING_MODEL, form: "un" });

    evidence = {
      negative: await evidenceFor(NEGATIVE_WORDS),
      reversive: await evidenceFor(REVERSIVE_WORDS),
    };
    responses = {};
  });

  afterAll(async () => {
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
      induced: 2,
      model: "deterministic/replay",
      quotaExhausted: false,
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

    for (const word of evidence.negative.words) {
      for (const gloss of word.glosses) {
        expect(negative).toContain(gloss);
      }
    }

    expect(reversive).toContain("(4 of 4)");
    expect(negative).toContain("(3 of 3)");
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

    expect(reversive).toContain(shortenGloss(used?.gloss ?? ""));
    expect(reversive).not.toContain(shortenGloss(unused?.gloss ?? ""));
  });

  it("falls back to the word's own first glosses for a member whose sense was never recorded", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update morpheme_sense_members set word_sense_id = null",
    );

    const model = recording();

    // No response is captured, so the model refuses; the prompt it saw is what matters.
    await expect(
      serviceWith(model).induceDefinitions({ form: "un" }),
    ).rejects.toThrow("No captured response");

    const [reversive] = model.prompts;
    const first = await database.dataSource.query<{ gloss: string }[]>(
      `select s.gloss from senses s join words w on w.id = s.word_id
        where w.lemma = 'unfold' order by s.position limit 1`,
    );

    expect(reversive).not.toContain("no gloss");
    expect(reversive).toContain(shortenGloss(first[0]?.gloss ?? ""));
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

  it("counts an empty, whitespace or overlong definition and a malformed answer as failures and writes none of them", async () => {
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

    expect(malformed.failures).toHaveLength(2);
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

  it("stops when the daily quota is spent, keeps what it wrote and resumes", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const stopped = await serviceWith(recording(1)).induceDefinitions({
      form: "un",
    });

    expect(stopped).toMatchObject({ induced: 1, quotaExhausted: true });
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "reverses an action" },
      { definition: null },
    ]);

    const resumed = await serviceWith(recording()).induceDefinitions({
      form: "un",
    });

    expect(resumed).toMatchObject({
      induced: 1,
      quotaExhausted: false,
      skipped: 1,
    });
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "reverses an action" },
      { definition: "not" },
    ]);
  });

  it("shows no more words than asked and says how many there are", async () => {
    expect.hasAssertions();

    const shown = await evidenceFor(REVERSIVE_WORDS, 2);

    responses[definitionPrompt({ ...shown, totalWords: 4 })] =
      reply("reverses");
    responses[
      definitionPrompt({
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

  it("leaves a sense that another run defined meanwhile, and counts it skipped, not induced", async () => {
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

  it("limits the senses defined in a run", async () => {
    expect.hasAssertions();

    capture("reverses an action", "not");

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "un",
      limit: 1,
    });

    expect(summary.induced).toBe(1);
    await expect(storedUn()).resolves.toMatchObject([
      { definition: "reverses an action" },
      { definition: null },
    ]);
  });

  it("reports a sense with no attested words and never asks the model about it", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `insert into morpheme_senses (morpheme_id, position)
       select id, 5 from morphemes where form = 'un' and kind = 'prefix'`,
    );
    capture("reverses an action", "not");

    const model = recording();
    const summary = await serviceWith(model).induceDefinitions({ form: "un" });

    expect(summary.induced).toBe(2);
    expect(summary.failures).toMatchObject([
      { form: "un", kind: "prefix", position: 5 },
    ]);
    expect(summary.failures[0]?.reason).toBe(
      "The sense has no attested words to define it from",
    );
    expect(model.prompts).toHaveLength(2);
  });

  it("does nothing, and needs no model, when no sense matches", async () => {
    expect.hasAssertions();

    const summary = await serviceWith(recording()).induceDefinitions({
      form: "nothing",
    });

    expect(summary).toStrictEqual({
      failures: [],
      induced: 0,
      model: null,
      quotaExhausted: false,
      skipped: 0,
      version: null,
    });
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
