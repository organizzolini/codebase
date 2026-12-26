import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ZodError } from "zod";

import {
  CheckpointerModule,
  DailyQuotaExhaustedError,
  GraphRunsModule,
  GraphRunsService,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { forgetRuns } from "../../../../../testing/forget-runs";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { DeterministicModelService } from "../../../model/modules/deterministic-model/deterministic-model.service";
import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";

import { AssaySurveyService } from "./assay-survey.service";
import { AssayPhasesService } from "./modules/assay-phases/assay-phases.service";
import { ScoreCoinagesModule } from "./modules/assay-phases/modules/score-coinages/score-coinages.module";
import { ScoreCoinagesService } from "./modules/assay-phases/modules/score-coinages/score-coinages.service";

import type { Model, ModelResult } from "../../../model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The model the deterministic embeddings claim to come from. */
const EMBEDDING_MODEL = "deterministic/text-hash";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** `un-` readings' bases, best score first, with glosses. */
const BASES = [
  ["fair", "just"],
  ["kind", "gentle"],
  ["new", "recent"],
  ["clear", "plain"],
  ["wise", "sage"],
  ["well", "healthy"],
] as const;

/** The score each reading is seeded with, best first, `kindish` last. */
const SEEDED_SCORES = [0.6, 0.55, 0.5, 0.45, 0.4, 0.35, 0.3];

/** Forms in judging order: rank within each affix sense, then score. */
const JUDGING_ORDER = [
  "unfair",
  "kindish",
  "unkind",
  "unnew",
  "unclear",
  "unwise",
  "unwell",
];

/** What the scripted model refuses on. */
interface Script {
  /** A form whose rating the reply garbles, out of range, every time it is asked. */
  readonly garbled?: string;

  /** Judging calls to allow before the quota is spent. */
  readonly judgeCalls?: number;

  /** The judging call, counted from 1, whose reply fits no schema. */
  readonly unreadableCall?: number;
}

/** One reading as the database holds it. */
interface StoredReading {
  form: string;
  judge_rating: number;
  meaning_verdict: null | string;
  nearest_word_id: null | string;
  new_sense: boolean;
  score: number;
}

/**
 * The deterministic model with a chat reply computed from the prompt, which
 * records every form it was asked to judge and spends its quota on request.
 */
class JudgingModel implements Model {
  constructor(private readonly script: Script = {}) {}

  readonly base = new DeterministicModelService();

  embedCalls = 0;

  judgeCalls = 0;

  readonly judged: string[] = [];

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
    this.embedCalls += 1;

    return this.base.embed(texts, options);
  }

  async generate(
    tier: InferenceTier,
    prompt: string,
  ): ReturnType<Model["generate"]> {
    return this.base.generate(tier, prompt);
  }

  async generateStructured<Output extends Record<string, unknown>>(
    _tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    if (this.judgeCalls >= (this.script.judgeCalls ?? Infinity)) {
      throw new DailyQuotaExhaustedError(1000);
    }

    this.judgeCalls += 1;

    if (this.judgeCalls === this.script.unreadableCall) {
      throw new ZodError([]);
    }

    const judgments = [...prompt.matchAll(/<reading n="(\d+)">\n(.+)/gu)].map(
      ([, number, form]) => {
        this.judged.push(form ?? "");

        return {
          rating: form === this.script.garbled ? 7 : 0.9,
          reading: Number(number),
          verdict: "passed",
        };
      },
    );

    return {
      output: await Promise.resolve(schema.parse({ judgments })),
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    };
  }
}

describe(AssaySurveyService, () => {
  let vectorsService: VectorsService;
  let deterministicModelService: DeterministicModelService;

  let database: DatabaseTestingModule;
  let surveyId: string;

  /** The service over a model, as the command builds it. */
  function serviceWith(model: Model): AssaySurveyService {
    const meaning = new AssayPhasesService(
      database.dataSource,
      new SimilarSensesService(
        database.dataSource,
        model,
        new VectorsService(),
      ),
      model,
      database.module.get(ScoreCoinagesService),
      new VectorsService(),
    );

    return new AssaySurveyService(
      database.dataSource,
      database.module.get(GraphRunsService),
      meaning,
      model,
    );
  }

  /** The composed gloss a reading of `un-` over a base is embedded from. */
  function glossOf(base: string, gloss: string, affix: string): string {
    return `${base}: ${gloss} + ${affix}: ${affix === "un" ? "not" : "somewhat"}`;
  }

  /** Every reading of the survey by form. */
  async function readings(): Promise<Map<string, StoredReading>> {
    const rows = await database.dataSource.query<StoredReading[]>(
      `select form, score, judge_rating, meaning_verdict, new_sense, nearest_word_id
         from coinages where survey_id = $1`,
      [surveyId],
    );

    return new Map(rows.map((row) => [row.form, row]));
  }

  /** Writes a word with one embedded sense and returns the word's id. */
  async function addWord(
    lemma: string,
    gloss: string,
    vector: number[],
  ): Promise<string> {
    const [word] = await database.dataSource.query<{ id: string }[]>(
      `insert into words (language, lemma, part_of_speech, etymology_number)
       values ('en', $1, 'adj', 0) returning id`,
      [lemma],
    );

    await database.dataSource.query(
      `insert into senses (word_id, position, gloss, embedding, embedding_model,
                           embedding_dimensions, embedding_version)
       values ($1, 0, $2, $3::halfvec(${WIDTH}), $4, ${WIDTH}, 'test')`,
      [word?.id, gloss, vectorsService.vectorLiteral(vector), EMBEDDING_MODEL],
    );

    return word?.id ?? "";
  }

  /** Writes a morpheme and returns its id. */
  async function addMorpheme(
    form: string,
    kind: string,
    wordId: null | string,
  ): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      `insert into morphemes (form, kind, language, word_id, in_wiktionary)
       values ($1, $2::morpheme_kind, 'en', $3, true) returning id`,
      [form, kind, wordId],
    );

    return row?.id ?? "";
  }

  /** Writes an affix and one sense of it, and returns the morpheme and sense ids. */
  async function addAffix(
    form: string,
    kind: string,
    definition: string,
  ): Promise<{ morphemeId: string; senseId: string }> {
    const morphemeId = await addMorpheme(form, kind, null);
    const [sense] = await database.dataSource.query<{ id: string }[]>(
      `insert into morpheme_senses (morpheme_id, position, definition, selected_parts_of_speech)
       values ($1, 0, $2, '{}') returning id`,
      [morphemeId, definition],
    );

    return { morphemeId, senseId: sense?.id ?? "" };
  }

  /** Writes a reading of the base under the affix, with its parts. */
  async function addReading(input: {
    affix: { morphemeId: string; senseId: string };
    baseId: string;
    form: string;
    prefix: boolean;
    score: number;
    wordId: null | string;
  }): Promise<void> {
    const { affix, baseId, form, prefix, score, wordId } = input;
    const [reading] = await database.dataSource.query<{ id: string }[]>(
      `insert into coinages (survey_id, form, parts_key, score, word_id, last_sense_id)
       values ($1, $2, $3, $4, $5, $6) returning id`,
      [
        surveyId,
        form,
        `${baseId}:|${affix.morphemeId}:${affix.senseId}`,
        score,
        wordId,
        affix.senseId,
      ],
    );
    const parts = prefix
      ? [
          [0, affix.morphemeId, affix.senseId],
          [1, baseId, null],
        ]
      : [
          [0, baseId, null],
          [1, affix.morphemeId, affix.senseId],
        ];

    for (const [position, morphemeId, senseId] of parts) {
      await database.dataSource.query(
        `insert into coinage_parts (coinage_id, position, morpheme_id, sense_id)
         values ($1, $2, $3, $4)`,
        [reading?.id, position, morphemeId, senseId],
      );
    }
  }

  /** Seeds seven readings: six `un-` over bases and `kindish`, two of them spelled as existing words. */
  async function seed(): Promise<void> {
    const [survey] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{}') returning id`,
    );

    surveyId = survey?.id ?? "";

    const un = await addAffix("un", "prefix", "not");
    const ish = await addAffix("ish", "suffix", "somewhat");
    const baseIds = new Map<string, string>();

    for (const [base, gloss] of BASES) {
      const wordId = await addWord(
        base,
        gloss,
        deterministicModelService.hashVector(`sense ${base}`, WIDTH),
      );

      baseIds.set(base, await addMorpheme(base, "root", wordId));
    }

    // Disclosed test input: `unkind` sits where its composed gloss does, `unfair` far from it.
    const unkindWord = await addWord(
      "unkind",
      "cruel",
      deterministicModelService.hashVector(
        glossOf("kind", "gentle", "un"),
        WIDTH,
      ),
    );
    const unfairWord = await addWord(
      "unfair",
      "biased",
      deterministicModelService.hashVector("something else entirely", WIDTH),
    );
    const words = new Map([
      ["unfair", unfairWord],
      ["unkind", unkindWord],
    ]);

    for (const [index, [base]] of BASES.entries()) {
      const form = `un${base}`;

      await addReading({
        affix: un,
        baseId: baseIds.get(base) ?? "",
        form,
        prefix: true,
        score: SEEDED_SCORES[index] ?? 0,
        wordId: words.get(form) ?? null,
      });
    }

    await addReading({
      affix: ish,
      baseId: baseIds.get("kind") ?? "",
      form: "kindish",
      prefix: false,
      score: SEEDED_SCORES[6] ?? 0,
      wordId: null,
    });
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));
    ({ instance: deterministicModelService } = await buildTestingModule(
      DeterministicModelService,
    ));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        GraphRunsModule,
        ScoreCoinagesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, morphemes, senses, words cascade",
    );
    await forgetRuns(database);
    await seed();
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("resumes a quota stop in the judge at the next unjudged reading, judging none twice", async () => {
    expect.hasAssertions();

    const model = new JudgingModel({ judgeCalls: 1 });
    const stopped = await serviceWith(model).assaySurvey({
      judgeBatchSize: 2,
      surveyId,
    });

    expect(stopped).toMatchObject({
      finished: false,
      judged: 2,
      phase: "judge",
      quotaExhausted: true,
    });
    expect(model.judged).toStrictEqual(JUDGING_ORDER.slice(0, 2));

    const resumedModel = new JudgingModel();
    const resumed = await serviceWith(resumedModel).assaySurvey({
      judgeBatchSize: 2,
      surveyId,
    });

    expect(resumed).toMatchObject({
      embedded: 0,
      finished: true,
      judged: 5,
      resumed: true,
    });
    expect(resumedModel.embedCalls).toBe(0);
    expect(resumedModel.judged).toStrictEqual(JUDGING_ORDER.slice(2));

    const stored = await readings();

    expect(
      [...stored.values()].every(
        ({ meaning_verdict: verdict }) => verdict === "passed",
      ),
    ).toBe(true);
  });

  it("places a reading against no word when no sense is embedded to compare it with", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update senses set embedding = null, embedding_model = null",
    );

    const summary = await serviceWith(new JudgingModel()).assaySurvey({
      surveyId,
    });

    expect(summary.placed).toBeGreaterThan(0);

    const stored = await readings();

    expect(stored.get("unkind")?.nearest_word_id).toBeNull();
  });

  it("marks a reading spelled as a word new_sense when its gloss is far from every sense of that word", async () => {
    expect.hasAssertions();

    await serviceWith(new JudgingModel()).assaySurvey({ surveyId });

    const stored = await readings();

    expect(stored.get("unfair")?.new_sense).toBe(true);
    expect(stored.get("unkind")?.new_sense).toBe(false);
    expect(stored.get("unnew")?.new_sense).toBe(false);
    expect(stored.get("unkind")?.nearest_word_id).not.toBeNull();
  });

  it.each([
    { isNew: false, similarity: 0.6 },
    { isNew: true, similarity: 0.4 },
  ])(
    "takes a gloss $similarity similar to the word's own sense as new: $isNew",
    async ({ isNew, similarity }) => {
      expect.hasAssertions();

      // Disclosed test input: two hashed vectors are all but orthogonal, so this mix of them lies at the similarity.
      const gloss = deterministicModelService.hashVector(
        glossOf("kind", "gentle", "un"),
        WIDTH,
      );
      const other = deterministicModelService.hashVector(
        "something else entirely",
        WIDTH,
      );
      const vector = gloss.map(
        (value, index) =>
          similarity * value +
          Math.sqrt(1 - similarity ** 2) * (other[index] ?? 0),
      );

      await database.dataSource.query(
        `update senses s set embedding = $1::halfvec(${WIDTH})
           from words w where w.id = s.word_id and w.lemma = 'unkind'`,
        [vectorsService.vectorLiteral(vector)],
      );
      await serviceWith(new JudgingModel()).assaySurvey({ surveyId });

      const stored = await readings();

      expect(stored.get("unkind")?.new_sense).toBe(isNew);
    },
  );

  it("carries a small budget's wave through every phase, moving only the scores it judged", async () => {
    expect.hasAssertions();

    const before = await readings();
    const model = new JudgingModel();
    const summary = await serviceWith(model).assaySurvey({
      judgeBatchSize: 5,
      limit: 15,
      surveyId,
    });
    const wave = JUDGING_ORDER.slice(0, 5);

    expect(summary).toMatchObject({
      embedded: 5,
      finished: false,
      judged: 5,
      placed: 5,
      stoppedBy: "budget",
    });
    expect(model.judged).toStrictEqual(wave);

    const after = await readings();
    const rest = [...after.entries()].filter(([form]) => !wave.includes(form));

    expect(after.get("unfair")?.judge_rating).toBe(0.9);
    expect(after.get("unfair")?.score).not.toBe(before.get("unfair")?.score);
    expect(rest).toHaveLength(2);
    expect(rest.map(([form, { score }]) => [form, score])).toStrictEqual(
      rest.map(([form]) => [form, before.get(form)?.score]),
    );
    expect(
      rest.map(([, { meaning_verdict: verdict }]) => verdict),
    ).toStrictEqual(rest.map(() => null));
  });

  it("takes each next wave from where the last ended, every sense's best first, embedding none beyond it", async () => {
    expect.hasAssertions();

    const first = new JudgingModel();
    const second = new JudgingModel();

    await serviceWith(first).assaySurvey({ limit: 6, surveyId });
    await serviceWith(second).assaySurvey({ limit: 6, surveyId });

    const embedded = await database.dataSource.query<{ count: number }[]>(
      `select count(*)::int as count from coinages
        where survey_id = $1 and gloss_embedding is not null`,
      [surveyId],
    );

    expect(first.judged).toStrictEqual(JUDGING_ORDER.slice(0, 2));
    expect(second.judged).toStrictEqual(JUDGING_ORDER.slice(2, 4));
    expect(embedded[0]?.count).toBe(4);
  });

  it("serves every sense once before any twice, across runs whose waves hold fewer coinages than there are senses", async () => {
    expect.hasAssertions();

    const first = new JudgingModel();
    const second = new JudgingModel();

    await serviceWith(first).assaySurvey({ limit: 3, surveyId });
    await serviceWith(second).assaySurvey({ limit: 3, surveyId });

    expect(first.judged).toStrictEqual(["unfair"]);
    expect(second.judged).toStrictEqual(["kindish"]);
  });

  it("judges a coinage whose sense was deleted in its turn among the senses", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update coinages set last_sense_id = null where form = 'kindish'",
    );

    const model = new JudgingModel();

    await serviceWith(model).assaySurvey({ judgeBatchSize: 7, surveyId });

    expect(model.judged).toStrictEqual(JUDGING_ORDER);
  });

  it("leaves a reading whose rating the reply garbled unjudged, offers it once, and finishes the rest", async () => {
    expect.hasAssertions();

    const model = new JudgingModel({ garbled: "unkind" });
    const summary = await serviceWith(model).assaySurvey({
      judgeBatchSize: 2,
      surveyId,
    });
    const stored = await readings();

    expect(summary).toMatchObject({ finished: true, judged: 6, unrated: 1 });
    expect(model.judged.filter((form) => form === "unkind")).toHaveLength(1);
    expect(model.judged).toHaveLength(7);
    expect(stored.get("unkind")?.meaning_verdict).toBeNull();
    expect(stored.get("unkind")?.judge_rating).toBe(0.5);
    expect(
      [...stored]
        .filter(([form]) => form !== "unkind")
        .map(([, { meaning_verdict: verdict }]) => verdict),
    ).toStrictEqual(Array.from({ length: 6 }, () => "passed"));
  });

  it("leaves the readings of an unreadable reply unjudged, offers them once, and finishes the rest", async () => {
    expect.hasAssertions();

    const model = new JudgingModel({ unreadableCall: 1 });
    const summary = await serviceWith(model).assaySurvey({
      judgeBatchSize: 2,
      surveyId,
    });
    const stored = await readings();

    expect(summary).toMatchObject({ finished: true, judged: 5, unrated: 2 });
    expect(model.judged).toStrictEqual(JUDGING_ORDER.slice(2));
    expect(stored.get("unfair")?.meaning_verdict).toBeNull();
    expect(stored.get("kindish")?.meaning_verdict).toBeNull();
    expect(stored.get("unkind")?.meaning_verdict).toBe("passed");
  });

  it("writes a rating and its rescore together, so a failed rescore leaves the reading unjudged", async () => {
    expect.hasAssertions();

    const scoring = database.module.get(ScoreCoinagesService);

    vi.spyOn(scoring, "rescore").mockRejectedValueOnce(new Error("crashed"));

    await expect(
      serviceWith(new JudgingModel()).assaySurvey({ surveyId }),
    ).rejects.toThrow("crashed");

    const stored = await readings();

    expect(
      [...stored.values()].map(
        ({ judge_rating: rating, meaning_verdict: verdict }) => [
          rating,
          verdict,
        ],
      ),
    ).toStrictEqual(Array.from({ length: 7 }, () => [0.5, null]));
  });
});
