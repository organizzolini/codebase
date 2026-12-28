import { createMock } from "@golevelup/ts-vitest";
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
  AFFIRMANCY_DATABASE_MIGRATIONS,
  Color,
  DATABASE_ENTITIES,
  GenerationService,
  Grammar,
  GrammarModule,
  GrammarService,
  SubjectModule,
  SubjectService,
} from "@codebase/affirmancy-db";
import {
  CheckpointerModule,
  InferenceService,
  ThreadModule,
} from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  distinctnessVerdictSchema,
  facetAssignmentSchema,
  generatedAffirmationsSchema,
  rewrittenAffirmationSchema,
  validationResultSchema,
} from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { NoSourcesError } from "../research/research.constants";
import { ResearchService } from "../research/research.service";
import { ThreadsService } from "../threads/threads.service";

import { AFFIRMATIONS_PER_GRAMMAR } from "./affirmation-graph.constants";
import { AffirmationGraphService } from "./affirmation-graph.service";
import { CandidateReviewService } from "./modules/candidate-review/candidate-review.service";
import { DistinctnessService } from "./modules/distinctness/distinctness.service";
import { FacetAssignmentService } from "./modules/facet-assignment/facet-assignment.service";
import { FacetTurnService } from "./modules/facet-turn/facet-turn.service";
import { GrammarBranchService } from "./modules/grammar-branch/grammar-branch.service";
import { RetryDelayService } from "./modules/retry-delay/retry-delay.service";

import type { ResearchSource } from "../research/research.types";
import type { SubjectReference } from "@codebase/affirmancy-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const UNKNOWN_ID = "00000000-0000-7000-8000-000000000000";

const ANALYSIS_USAGE = {
  inputTokens: 1200,
  outputTokens: 340,
  totalTokens: 1540,
};
const GENERATION_USAGE = {
  inputTokens: 800,
  outputTokens: 120,
  totalTokens: 920,
};
const VALIDATION_USAGE = {
  inputTokens: 200,
  outputTokens: 20,
  totalTokens: 220,
};
const PLANNING_USAGE = {
  inputTokens: 500,
  outputTokens: 90,
  totalTokens: 590,
};
/** The facet writer's answer: enough that two grammars share none. */
const PLANNED_FACETS = Array.from({ length: 6 }, (_, index) => ({
  imagery: `imagery ${index}`,
  lesson: `lesson ${index}`,
  name: `facet ${index}`,
}));

const SOURCES: ResearchSource[] = [
  {
    extractor: "readability",
    position: 1,
    text: "The head holds the senses.",
    title: "Head",
    url: "https://a.test/head",
  },
];

interface StoredAffirmation {
  rank: number;
  text: string;
}

let database: DatabaseTestingModule;
let history: ThreadsService;
let inference: DeepMocked<InferenceService>;
let research: DeepMocked<ResearchService>;
let service: AffirmationGraphService;
const retryDelay = vi.fn<RetryDelayService["wait"]>();
let headSubject: SubjectReference;
let grammarIds: string[];

/** Queues the model's answers in the order the graph asks: write, then grammar and subject per affirmation. */
function answer(
  ...results: ReturnType<typeof verdict | typeof written>[]
): void {
  for (const result of results) {
    inference.generateStructured.mockResolvedValueOnce(result);
  }
}

/** Answers every call by the schema it asks for: the model's texts for generation, a pass for each validator. */
function answerEveryGrammar(
  textsFor: (messages: unknown) => string[] = () => [
    "I begin anew",
    "I am steady",
    "I am whole",
  ],
): void {
  inference.generateStructured.mockImplementation(
    async (_tier, schema, messages) => {
      await Promise.resolve();

      if (schema === rewrittenAffirmationSchema) {
        return rewritten();
      }

      if (schema === distinctnessVerdictSchema) {
        return judgesNothing();
      }

      return schema === generatedAffirmationsSchema
        ? written(...textsFor(messages))
        : verdict(true);
    },
  );
}

/** Queues the first two structured calls of a thread: the facet writer, then the facet matcher, which leaves every pick to the repair. */
function answerFacets(): void {
  inference.generateStructured
    .mockResolvedValueOnce({
      output: { facets: PLANNED_FACETS },
      usage: PLANNING_USAGE,
    })
    .mockResolvedValueOnce({
      output: { assignments: [] },
      usage: PLANNING_USAGE,
    });
}

/**
 * Makes the grammar with the given note write `FAIL` texts, which both
 * validators reject; every other grammar passes.
 */
function answerWithFailingGrammar(
  failingNote: string,
  failingTexts: (attempt: number) => string[],
): void {
  let failingAttempts = 0;

  inference.generateStructured.mockImplementation(
    async (_tier, schema, messages) => {
      await Promise.resolve();
      const text = JSON.stringify(messages);

      if (schema === rewrittenAffirmationSchema) {
        return rewritten();
      }

      if (schema === distinctnessVerdictSchema) {
        return judgesNothing();
      }

      if (schema !== generatedAffirmationsSchema) {
        return verdict(!text.includes("FAIL"), "Not about the head");
      }

      if (text.includes(failingNote)) {
        failingAttempts += 1;

        return written(...failingTexts(failingAttempts));
      }

      return written("I begin anew", "I am steady", "I am whole");
    },
  );
}

/** The reasons the model calls are told apart by, counted. */
async function callCounts(threadId: string): Promise<Record<string, number>> {
  const view = await history.viewThread(threadId, { includeMessages: true });
  const counts: Record<string, number> = {};

  for (const { modelCalls } of view.steps ?? []) {
    for (const { stage } of modelCalls) {
      counts[stage] = (counts[stage] ?? 0) + 1;
    }
  }

  return counts;
}

/** The distinctness judge's answer when no affirmations clash; it costs nothing, so token totals stay the generation's. */
function judgesNothing(): {
  output: { groups: never[] };
  usage: { inputTokens: number; outputTokens: number; totalTokens: number };
} {
  return {
    output: { groups: [] },
    usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
  };
}

/** `count` passing verdicts, the answer to `count` validator calls. */
function passes(count: number): ReturnType<typeof verdict>[] {
  return Array.from({ length: count }, () => verdict(true));
}

async function runCount(): Promise<number> {
  const threads = await history.listThreads({ limit: 1000 });

  return threads.length;
}

async function storedAffirmations(
  threadId: string,
): Promise<readonly StoredAffirmation[]> {
  return database.dataSource.query(
    `SELECT rank::int, text FROM affirmancy.affirmations WHERE thread_id = $1 ORDER BY grammar_id, rank`,
    [threadId],
  );
}

/** Each stored affirmation's grammar, rank and text in one thread. */
async function storedByGrammar(
  threadId: string,
): Promise<readonly { grammarId: string; rank: number; text: string }[]> {
  return database.dataSource.query(
    `SELECT grammar_id AS "grammarId", rank::int, text FROM affirmancy.affirmations WHERE thread_id = $1 ORDER BY grammar_id, rank`,
    [threadId],
  );
}

/** What a validator answers. */
function verdict(
  valid: boolean,
  reason = "It fits",
): {
  output: { reason: string; valid: boolean };
  usage: typeof VALIDATION_USAGE;
} {
  return { output: { reason, valid }, usage: VALIDATION_USAGE };
}

/** The number of failed attempts at each wait between attempts, in the order they were asked for. */
function waitedAfterAttempts(): number[] {
  return retryDelay.mock.calls.map(([failedAttempts]) => failedAttempts);
}

let rewriteNumber = 0;
const REWRITTEN_PREFIX = "I rest in calm";

interface SlotAnswers {
  /** Whether both validators reject the rewritten texts, which carry the `rewrittenPrefix`. */
  readonly rejectRewrites?: boolean;
  /** What the rewrite model answers, once per rewrite attempt. */
  readonly rewrite?: () =>
    | Promise<ReturnType<typeof rewritten>>
    | ReturnType<typeof rewritten>;
}

/**
 * Answers generation by affirmation slot; validators reject only rewrites.
 */
function answerWithSlots(
  textOfSlot: (slot: number) => string,
  { rejectRewrites = false, rewrite = () => rewritten() }: SlotAnswers = {},
): void {
  let nextSlot = 0;

  inference.generateStructured.mockImplementation(
    async (_tier, schema, messages) => {
      await Promise.resolve();

      if (schema === rewrittenAffirmationSchema) {
        return rewrite();
      }

      if (schema === distinctnessVerdictSchema) {
        return judgesNothing();
      }

      if (schema === generatedAffirmationsSchema) {
        const first = nextSlot;

        nextSlot += AFFIRMATIONS_PER_GRAMMAR;

        return written(
          textOfSlot(first),
          textOfSlot(first + 1),
          textOfSlot(first + 2),
        );
      }

      const rejected =
        rejectRewrites && JSON.stringify(messages).includes(REWRITTEN_PREFIX);

      return verdict(!rejected, rejected ? "Not about the head" : undefined);
    },
  );
}

/** What the rewrite answers: a text no other affirmation has, so a rewritten affirmation clashes with nothing. */
function rewritten(): {
  output: { affirmation: string; facetName: string };
  usage: typeof GENERATION_USAGE;
} {
  rewriteNumber += 1;

  return {
    output: {
      affirmation: `${REWRITTEN_PREFIX} ${rewriteNumber}`,
      facetName: "unlisted facet",
    },
    usage: GENERATION_USAGE,
  };
}

/** What the creative model answers: the affirmations it wrote. */
function written(...affirmations: string[]): {
  output: { affirmations: string[] };
  usage: typeof GENERATION_USAGE;
} {
  return { output: { affirmations }, usage: GENERATION_USAGE };
}

describe(AffirmationGraphService, () => {
  beforeAll(async (): Promise<void> => {
    inference = createMock<InferenceService>();
    research = createMock<ResearchService>();
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [
        LoggerModule,
        CheckpointerModule.forRoot({ project: "affirmancy" }),
        GrammarModule,
        SubjectModule,
        ThreadModule.forRoot({ project: "affirmancy" }),
      ],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [
        AffirmationGraphService,
        CandidateReviewService,
        DistinctnessService,
        FacetAssignmentService,
        FacetTurnService,
        GenerationService,
        GrammarBranchService,
        PromptService,
        ResearchGraphService,
        ThreadsService,
        { provide: InferenceService, useValue: inference },
        { provide: ResearchService, useValue: research },
        { provide: RetryDelayService, useValue: { wait: retryDelay } },
      ],
    });
    service = database.module.get(AffirmationGraphService);
    history = database.module.get(ThreadsService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        await database.module.get(GrammarService).seed(entityManager);
        const subjects = database.module.get(SubjectService);
        await subjects.seedSubjects(entityManager, { entity: Color }, [
          { emoji: "🙂", name: "Head", rank: 1, slug: "head" },
        ]);
      },
    );
    const head = await database
      .repository(Color)
      .findOneByOrFail({ slug: "head" });
    headSubject = { subjectId: head.id, subjectType: "color" };
    const grammars = await database
      .repository(Grammar)
      .find({ order: { id: "ASC" } });
    grammarIds = grammars.map(({ id }) => id);
  }, STARTUP_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    retryDelay.mockReset();
    retryDelay.mockResolvedValue(undefined);
    inference.generate.mockReset();
    inference.generateStructured.mockReset();
    // The judge runs last, after every queued answer is used, so it gets this default.
    inference.generateStructured.mockImplementation(async (_tier, schema) => {
      await Promise.resolve();

      if (schema !== distinctnessVerdictSchema) {
        throw new Error("no answer was queued for this call");
      }

      return judgesNothing();
    });
    research.gatherSources.mockReset();
    research.renderSources.mockReset();
    research.requireSearxng.mockReset();
    research.requireSearxng.mockResolvedValue(undefined);
    research.gatherSources.mockResolvedValue(SOURCES);
    research.renderSources.mockReturnValue("rendered sources");
    inference.generate
      .mockResolvedValueOnce({
        output: "the source analysis",
        usage: ANALYSIS_USAGE,
      })
      .mockResolvedValueOnce({ output: "the document", usage: ANALYSIS_USAGE })
      .mockResolvedValueOnce({
        output: "the document analysis",
        usage: ANALYSIS_USAGE,
      });
    answerFacets();
  });

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  describe("run", () => {
    it("stores a grammar that passes on the first attempt, and keeps the rest of the thread", async () => {
      expect.hasAssertions();

      answer(
        written("✨ I begin anew.", "I welcome the day!", "I am steady"),
        ...passes(6),
      );

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes).toStrictEqual([
        {
          attempts: 1,
          exhausted: false,
          grammarId: grammarIds[0],
          keptCount: 3,
          rejectedCount: 0,
        },
      ]);
      expect(result.validationFailures).toStrictEqual([]);
      expect(result.tokenUsage).toStrictEqual({
        inputTokens: 3 * 1200 + 800 + 6 * 200 + 2 * 500,
        outputTokens: 3 * 340 + 120 + 6 * 20 + 2 * 90,
        totalTokens: 3 * 1540 + 920 + 6 * 220 + 2 * 590,
      });
      expect(waitedAfterAttempts()).toStrictEqual([]);

      await expect(storedAffirmations(result.threadId)).resolves.toStrictEqual([
        { rank: 1, text: "I begin anew" },
        { rank: 2, text: "I welcome the day!" },
        { rank: 3, text: "I am steady" },
      ]);

      const view = await history.viewThread(result.threadId, {
        includeMessages: true,
      });

      expect(view).toMatchObject({
        kind: "affirmations",
        status: "completed",
        subjectId: headSubject.subjectId,
        subjectSlug: "head",
        subjectType: "color",
        tokenUsage: result.tokenUsage,
        totalTokens: result.tokenUsage.totalTokens,
      });
      expect(view.stepCount).toBeGreaterThan(5);
      expect(view.sources).toBe("rendered sources");
      expect(view.documents).toStrictEqual([
        { text: "the source analysis", title: "Source analysis" },
        { text: "the document", title: "Reference document" },
        { text: "the document analysis", title: "Document analysis" },
      ]);
      expect(view.grammars).toHaveLength(1);
      expect(view.grammars[0]?.reviews).toHaveLength(3);
      expect(view.grammars[0]?.reviews.every(({ passed }) => passed)).toBe(
        true,
      );
      await expect(callCounts(result.threadId)).resolves.toStrictEqual({
        analyze_document: 1,
        analyze_sources: 1,
        assign_facets: 1,
        check_distinctness: 1,
        generate_affirmations: 1,
        generate_document: 1,
        validate_grammar: 3,
        validate_subject: 3,
        write_facets: 1,
      });
    });

    it("walks the pipeline in order with the prompts the Python pipeline used", async () => {
      expect.hasAssertions();

      answer(
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      const prompts = database.module.get(PromptService);
      const subject = { name: "Head", typeName: "Color" };

      expect(
        inference.generate.mock.calls.map(([tier, messages]) => [
          tier,
          messages,
        ]),
      ).toStrictEqual([
        [
          "analytical",
          prompts.affirmationsAnalyzeSources({
            sources: "rendered sources",
            subject,
          }),
        ],
        [
          "generative",
          prompts.affirmationsGenerateDocument({
            sourceAnalysis: "the source analysis",
            subject,
          }),
        ],
        [
          "analytical",
          prompts.affirmationsAnalyzeDocument({
            document: "the document",
            subject,
          }),
        ],
      ]);
      expect(
        inference.generateStructured.mock.calls.map(([tier, schema]) => [
          tier,
          schema,
        ]),
      ).toStrictEqual([
        // The facet schema is built per run, with the minimum for its grammars.
        ["analytical", expect.any(Object)],
        ["analytical", facetAssignmentSchema],
        ["creative", generatedAffirmationsSchema],
        ...Array.from({ length: 6 }, () => [
          "validator",
          validationResultSchema,
        ]),
        ["analytical", distinctnessVerdictSchema],
      ]);

      const generationInput = (
        inference.generateStructured.mock.calls[2] ?? []
      )[2];
      const grammarInput = (
        inference.generateStructured.mock.calls[3] ?? []
      )[2];
      const subjectInput = (
        inference.generateStructured.mock.calls[4] ?? []
      )[2];

      expect(JSON.stringify(generationInput)).toContain(
        "the document analysis",
      );
      expect(JSON.stringify(grammarInput)).toContain("I begin anew");
      expect(JSON.stringify(subjectInput)).toContain("I begin anew");
      expect(JSON.stringify(subjectInput)).toContain("the document");
    });

    it("retries only for the missing affirmations, stores only the passing ones, and never keeps more than three", async () => {
      expect.hasAssertions();

      answer(
        written("I am strong", "I was strong", "I am calm"),
        verdict(true),
        verdict(true),
        verdict(false, "The verb is in the past tense"),
        verdict(true),
        verdict(true),
        verdict(true),
        // The second attempt is asked for the one failed facet, and writes
        // three: only the first is used, so the other two are never stored or checked.
        written("I am steady", "I am whole", "I am free"),
        verdict(true),
        verdict(true),
      );

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes).toStrictEqual([
        {
          attempts: 2,
          exhausted: false,
          grammarId: grammarIds[0],
          keptCount: 3,
          rejectedCount: 1,
        },
      ]);
      expect(result.validationFailures).toHaveLength(1);
      expect(result.validationFailures[0]).toMatch(
        /^\[.+\] 'I was strong': The verb is in the past tense$/,
      );
      expect(waitedAfterAttempts()).toStrictEqual([1]);

      await expect(storedAffirmations(result.threadId)).resolves.toStrictEqual([
        { rank: 1, text: "I am strong" },
        { rank: 2, text: "I am steady" },
        { rank: 3, text: "I am calm" },
      ]);

      const view = await history.viewThread(result.threadId);
      const reviews = view.grammars[0]?.reviews ?? [];

      expect(reviews.map(({ attempt }) => attempt)).toStrictEqual([1, 1, 1, 2]);
      expect(reviews[1]).toMatchObject({
        grammar: { reason: "The verb is in the past tense", valid: false },
        passed: false,
        subject: { reason: "It fits", valid: true },
        text: "I was strong",
      });
      await expect(callCounts(result.threadId)).resolves.toMatchObject({
        generate_affirmations: 2,
        validate_grammar: 4,
        validate_subject: 4,
      });
    });

    it("rejects an affirmation that fails the subject check even when its grammar passes", async () => {
      expect.hasAssertions();

      answer(
        written("I am the head", "I am the face", "I am the brow"),
        verdict(true),
        verdict(false, "It names the heart"),
        ...passes(4),
        written("I am the crown"),
        ...passes(2),
      );

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });
      const view = await history.viewThread(result.threadId);

      expect(view.grammars[0]?.reviews[0]).toMatchObject({
        grammar: { reason: "It fits", valid: true },
        passed: false,
        subject: { reason: "It names the heart", valid: false },
      });
      await expect(storedAffirmations(result.threadId)).resolves.toStrictEqual([
        { rank: 1, text: "I am the crown" },
        { rank: 2, text: "I am the face" },
        { rank: 3, text: "I am the brow" },
      ]);
    });

    it("retries when the model writes nothing", async () => {
      expect.hasAssertions();

      answer(
        written(),
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes[0]).toMatchObject({
        attempts: 2,
        exhausted: false,
        keptCount: 3,
      });
      expect(result.validationFailures).toHaveLength(1);
      expect(result.validationFailures[0]).toMatch(
        /^\[.+\] no affirmations were written$/,
      );
      expect(waitedAfterAttempts()).toStrictEqual([1]);
    });

    it("retries for the shortfall when the model writes fewer than are wanted", async () => {
      expect.hasAssertions();

      answer(
        written("I begin anew", "I am steady"),
        ...passes(4),
        written("I am whole", "I am free"),
        ...passes(2),
      );

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes[0]).toMatchObject({
        attempts: 2,
        exhausted: false,
        keptCount: 3,
      });
      expect(result.validationFailures).toHaveLength(1);
      expect(result.validationFailures[0]).toMatch(
        /^\[.+\] 2 of 3 wanted affirmations were written$/,
      );
      await expect(storedAffirmations(result.threadId)).resolves.toStrictEqual([
        { rank: 1, text: "I begin anew" },
        { rank: 2, text: "I am steady" },
        { rank: 3, text: "I am whole" },
      ]);
    });

    it("drops an affirmation that cleans to nothing and counts it toward the shortfall", async () => {
      expect.hasAssertions();

      answer(
        written("✨✨", "...", "   "),
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes[0]).toMatchObject({ attempts: 2, keptCount: 3 });
      expect(result.validationFailures[0]).toMatch(
        /no affirmations were written$/,
      );
      await expect(storedAffirmations(result.threadId)).resolves.toHaveLength(
        3,
      );
    });

    it("gives up on a grammar after six attempts, stores nothing for it, and still completes the thread", async () => {
      expect.hasAssertions();

      for (let attempt = 1; attempt <= 6; attempt += 1) {
        answer(
          written(
            `I am one ${attempt}`,
            `I am two ${attempt}`,
            `I am three ${attempt}`,
          ),
          ...Array.from({ length: 3 }, () => [
            verdict(true),
            verdict(false, "Not about the head"),
          ]).flat(),
        );
      }

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes).toStrictEqual([
        {
          attempts: 6,
          exhausted: true,
          grammarId: grammarIds[0],
          keptCount: 0,
          rejectedCount: 18,
        },
      ]);
      expect(result.validationFailures).toHaveLength(18);
      expect(waitedAfterAttempts()).toStrictEqual([1, 2, 3, 4, 5]);
      // No affirmation was stored, so the distinctness judge is skipped.
      expect(inference.generateStructured).toHaveBeenCalledTimes(44);
      await expect(storedAffirmations(result.threadId)).resolves.toStrictEqual(
        [],
      );

      const view = await history.viewThread(result.threadId);

      expect(view.status).toBe("completed");
      expect(view.grammars[0]?.reviews).toHaveLength(18);
      expect(view.grammars[0]?.reviews.some(({ passed }) => passed)).toBe(
        false,
      );
    });

    it("stores the passing affirmations of an exhausted grammar, so fewer than three may be kept", async () => {
      expect.hasAssertions();

      for (let attempt = 1; attempt <= 6; attempt += 1) {
        answer(
          written(attempt === 1 ? "I am first" : `I am ${attempt}`),
          ...(attempt === 1
            ? passes(2)
            : [verdict(false, "Not about the head"), verdict(true)]),
        );
      }

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(result.outcomes[0]).toMatchObject({
        attempts: 6,
        exhausted: true,
        keptCount: 1,
      });
      await expect(storedAffirmations(result.threadId)).resolves.toStrictEqual([
        { rank: 1, text: "I am first" },
      ]);
    });

    it("writes every grammar and stores three affirmations each", async () => {
      expect.hasAssertions();

      answerEveryGrammar();
      const chosen = grammarIds.slice(0, 10);

      const result = await service.run(headSubject, { grammarIds: chosen });

      expect(result.outcomes.map(({ grammarId }) => grammarId)).toStrictEqual(
        chosen,
      );
      expect(
        result.outcomes.every(
          ({ attempts, exhausted, keptCount }) =>
            attempts === 1 && !exhausted && keptCount === 3,
        ),
      ).toBe(true);

      const stored = await storedByGrammar(result.threadId);

      expect(stored).toHaveLength(chosen.length * 3);

      for (const grammarId of chosen) {
        expect(
          stored
            .filter((affirmation) => affirmation.grammarId === grammarId)
            .map(({ rank }) => rank),
        ).toStrictEqual([1, 2, 3]);
      }
    });

    it("never has more than the maximum concurrency in flight, and runs more than one at a time", async () => {
      expect.hasAssertions();

      let concurrent = 0;
      let peakConcurrent = 0;

      inference.generateStructured.mockImplementation(async (_tier, schema) => {
        concurrent += 1;
        peakConcurrent = Math.max(peakConcurrent, concurrent);
        // Yield so the other branches can start before this call returns.
        await new Promise((resolve) => {
          setImmediate(resolve);
        });
        concurrent -= 1;

        if (schema === rewrittenAffirmationSchema) {
          return rewritten();
        }

        if (schema === distinctnessVerdictSchema) {
          return judgesNothing();
        }

        return schema === generatedAffirmationsSchema
          ? written("I begin anew", "I am steady", "I am whole")
          : verdict(true);
      });

      const result = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 10),
      });

      expect(result.outcomes).toHaveLength(10);
      expect(peakConcurrent).toBeLessThanOrEqual(4);
      expect(peakConcurrent).toBeGreaterThan(1);
    });

    it("outcomes follow grammar order even when later grammars finish first", async () => {
      expect.hasAssertions();

      const first = await database
        .repository(Grammar)
        .findOneByOrFail({ id: grammarIds[0] ?? "" });

      // The first grammar always fails, so it spends six attempts and finishes
      // after the grammars that pass on their first attempt.
      answerWithFailingGrammar(first.note, (attempt) =>
        attempt === 1
          ? ["I am first", "FAIL one", "FAIL two"]
          : [`FAIL ${attempt} a`, `FAIL ${attempt} b`],
      );

      const chosen = grammarIds.slice(0, 4);
      const result = await service.run(headSubject, { grammarIds: chosen });

      expect(result.outcomes.map(({ grammarId }) => grammarId)).toStrictEqual(
        chosen,
      );
      expect(result.outcomes[0]).toMatchObject({
        attempts: 6,
        exhausted: true,
      });
      expect(result.outcomes.slice(1)).toStrictEqual(
        chosen.slice(1).map((grammarId) => ({
          attempts: 1,
          exhausted: false,
          grammarId,
          keptCount: 3,
          rejectedCount: 0,
        })),
      );
    });

    it("a grammar that exhausts its attempts stores fewer affirmations and does not stop the others", async () => {
      expect.hasAssertions();

      const first = await database
        .repository(Grammar)
        .findOneByOrFail({ id: grammarIds[0] ?? "" });

      answerWithFailingGrammar(first.note, (attempt) =>
        attempt === 1
          ? ["I am first", "FAIL one", "FAIL two"]
          : [`FAIL ${attempt} a`, `FAIL ${attempt} b`],
      );

      const chosen = grammarIds.slice(0, 3);
      const result = await service.run(headSubject, { grammarIds: chosen });

      expect(result.outcomes[0]).toMatchObject({
        attempts: 6,
        exhausted: true,
        keptCount: 1,
      });

      const stored = await storedByGrammar(result.threadId);

      expect(
        stored.filter(({ grammarId }) => grammarId === chosen[0]),
      ).toStrictEqual([{ grammarId: chosen[0], rank: 1, text: "I am first" }]);
      expect(
        stored.filter(({ grammarId }) => grammarId === chosen[1]),
      ).toHaveLength(3);
      expect(
        stored.filter(({ grammarId }) => grammarId === chosen[2]),
      ).toHaveLength(3);
    });

    it("saves no thread when no grammar is chosen", async () => {
      expect.hasAssertions();

      const before = await runCount();

      await expect(
        service.run(headSubject, { grammarIds: [] }),
      ).rejects.toThrow("No grammar was chosen");
      expect(inference.generate).not.toHaveBeenCalled();
      await expect(runCount()).resolves.toBe(before);
    });

    it("saves no thread when a chosen grammar does not exist, and names it", async () => {
      expect.hasAssertions();

      const before = await runCount();

      await expect(
        service.run(headSubject, {
          grammarIds: [grammarIds[0] ?? "", UNKNOWN_ID],
        }),
      ).rejects.toThrow(`Unknown grammar ids: ${UNKNOWN_ID}`);
      await expect(runCount()).resolves.toBe(before);
    });

    it("keeps the affirmations of finished grammars when a later one fails", async () => {
      expect.hasAssertions();

      const second = await database
        .repository(Grammar)
        .findOneByOrFail({ id: grammarIds[1] ?? "" });
      const generation = database.module.get(GenerationService);
      const originalAdd = generation.addAffirmations.bind(generation);
      let resolveStored: () => void = () => undefined;
      const firstStored = new Promise<void>((resolve) => {
        resolveStored = resolve;
      });
      const spy = vi
        .spyOn(generation, "addAffirmations")
        .mockImplementation(async (subject, threadId, input) => {
          const ids = await originalAdd(subject, threadId, input);

          if (input.grammarId === grammarIds[0]) {
            resolveStored();
          }

          return ids;
        });

      answerEveryGrammar();
      // The second grammar fails only after the first has stored its affirmations.
      inference.generateStructured.mockImplementation(
        async (_tier, schema, messages) => {
          if (
            schema === generatedAffirmationsSchema &&
            JSON.stringify(messages).includes(second.note)
          ) {
            await firstStored;
            throw new Error("model unavailable");
          }

          if (schema === rewrittenAffirmationSchema) {
            return rewritten();
          }

          if (schema === distinctnessVerdictSchema) {
            return judgesNothing();
          }

          return schema === generatedAffirmationsSchema
            ? written("I begin anew", "I am steady", "I am whole")
            : verdict(true);
        },
      );

      try {
        await expect(
          service.run(headSubject, {
            grammarIds: grammarIds.slice(0, 2),
          }),
        ).rejects.toThrow("model unavailable");
      } finally {
        spy.mockRestore();
      }

      const [failed] = await history.listThreads({ limit: 1 });

      expect(failed).toMatchObject({ kind: "affirmations", status: "failed" });
      await expect(
        storedByGrammar(failed?.threadId ?? ""),
      ).resolves.toHaveLength(3);
    });

    it("lets a failed model call through and records it on the thread, storing nothing unfinished", async () => {
      expect.hasAssertions();

      answer(written("I am strong", "I am calm", "I am free"), verdict(true));
      inference.generateStructured.mockRejectedValueOnce(
        new Error("model unavailable"),
      );

      const failure: unknown = await service
        .run(headSubject, { grammarIds: grammarIds.slice(0, 1) })
        .catch((error: unknown) => error);

      expect(failure).toMatchObject({ message: "model unavailable" });

      const [failed] = await history.listThreads({ limit: 1 });
      const view = await history.viewThread(failed?.threadId ?? "");

      expect(failure).toMatchObject({ threadId: view.threadId });

      expect(view).toMatchObject({
        errorMessage: "model unavailable",
        sources: "rendered sources",
        status: "failed",
      });
      expect(view.documents).toHaveLength(3);
      await expect(storedAffirmations(view.threadId)).resolves.toStrictEqual(
        [],
      );
    });

    it("records a thread that found no source as failed", async () => {
      expect.hasAssertions();

      research.gatherSources.mockRejectedValue(new NoSourcesError("the query"));

      await expect(service.run(headSubject)).rejects.toMatchObject({
        cause: new NoSourcesError("the query"),
        name: "ThreadFailedError",
      });

      const [failed] = await history.listThreads({ limit: 1 });

      expect(failed?.status).toBe("failed");
      await expect(
        history.viewThread(failed?.threadId ?? ""),
      ).resolves.toMatchObject({
        errorMessage: "No content could be extracted for query: the query",
      });
    });

    it("saves no thread when the search server is down", async () => {
      expect.hasAssertions();

      research.requireSearxng.mockRejectedValue(new Error("run searxng:up"));

      const before = await runCount();

      await expect(service.run(headSubject)).rejects.toThrow("run searxng:up");
      await expect(runCount()).resolves.toBe(before);
    });

    it("saves no thread for a subject that does not exist", async () => {
      expect.hasAssertions();

      const before = await runCount();

      await expect(
        service.run({ subjectId: UNKNOWN_ID, subjectType: "color" }),
      ).rejects.toThrow(`There is no color with the id ${UNKNOWN_ID}.`);
      await expect(runCount()).resolves.toBe(before);
    });

    it("makes a new thread on a re-run and leaves the first as it was", async () => {
      expect.hasAssertions();

      answer(
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const first = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      inference.generate
        .mockResolvedValueOnce({ output: "again", usage: ANALYSIS_USAGE })
        .mockResolvedValueOnce({ output: "again", usage: ANALYSIS_USAGE })
        .mockResolvedValueOnce({ output: "again", usage: ANALYSIS_USAGE });
      answerFacets();
      answer(
        written("I begin again", "I am steady", "I am whole"),
        ...passes(6),
      );

      const second = await service.run(headSubject, {
        grammarIds: grammarIds.slice(0, 1),
      });

      expect(second.threadId).not.toBe(first.threadId);
      await expect(storedAffirmations(first.threadId)).resolves.toHaveLength(3);
      await expect(storedAffirmations(second.threadId)).resolves.toMatchObject([
        { rank: 1, text: "I begin again" },
        { rank: 2 },
        { rank: 3 },
      ]);
    });
  });

  describe("rewriting clashes", () => {
    /** Slot 3 repeats slot 0's text. */
    const duplicateAtSlotThree = (slot: number): string =>
      `I welcome code${slot === 3 ? 0 : slot}`;

    it("rewriteClashes updates every non-keeper and leaves the keeper alone", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree);
      const updateText = vi.spyOn(
        database.module.get(GenerationService),
        "updateText",
      );

      const result = await service.run(headSubject);
      const stored = await storedAffirmations(result.threadId);
      const rewrittenCalls = updateText.mock.calls;

      updateText.mockRestore();

      expect(rewrittenCalls).toHaveLength(1);
      expect(
        stored.filter(({ text }) => text === "I welcome code0"),
      ).toHaveLength(1);
      expect(stored.map(({ text }) => text)).toContain(rewrittenCalls[0]?.[1]);
    });

    it("a thread with two identical affirmations ends with 48 rows, the duplicate replaced, ranks unchanged", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree);
      const updateText = vi.spyOn(
        database.module.get(GenerationService),
        "updateText",
      );

      const result = await service.run(headSubject);
      const stored = await storedByGrammar(result.threadId);
      const updatedIds = updateText.mock.calls.map(([id]) => id);

      updateText.mockRestore();

      expect(stored).toHaveLength(48);
      expect(new Set(stored.map(({ text }) => text)).size).toBe(48);

      for (const grammarId of grammarIds) {
        expect(
          stored
            .filter((affirmation) => affirmation.grammarId === grammarId)
            .map(({ rank }) => rank),
        ).toStrictEqual([1, 2, 3]);
      }

      expect(updatedIds).toHaveLength(1);

      const rows: { id: string }[] = await database.dataSource.query(
        `SELECT id FROM affirmancy.affirmations WHERE thread_id = $1`,
        [result.threadId],
      );

      expect(rows).toHaveLength(48);
      expect(rows.map(({ id }) => id)).toContain(updatedIds[0]);
    });

    it("stops early when a round finds no clash after the rewrites", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree);

      const result = await service.run(headSubject);
      const counts = await callCounts(result.threadId);

      expect(counts["check_distinctness"]).toBe(2);
      expect(counts["rewrite_affirmation"]).toBe(1);
    });

    it("stops after three rounds with groups left and keeps all affirmations", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree, {
        rewrite: () => ({
          output: { affirmation: "I welcome code0", facetName: "Unlisted" },
          usage: GENERATION_USAGE,
        }),
      });

      const result = await service.run(headSubject);
      const counts = await callCounts(result.threadId);
      const stored = await storedByGrammar(result.threadId);

      expect(counts["check_distinctness"]).toBe(4);
      expect(counts["rewrite_affirmation"]).toBe(3);
      expect(stored).toHaveLength(48);
      expect(
        stored.filter(({ text }) => text === "I welcome code0"),
      ).toHaveLength(2);
      expect(result.distinctness.knownRepeats).toContainEqual({
        texts: ["I welcome code0", "I welcome code0"],
      });
    });

    it("hands the run's abort signal to every model call, rewrites included", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree);

      await service.run(headSubject);

      const signals = [
        ...inference.generate.mock.calls.map((call) => call[2]),
        ...inference.generateStructured.mock.calls.map(
          (call) => call[2].signal,
        ),
      ];

      expect(signals.length).toBeGreaterThan(100);
      expect(signals.every((signal) => signal instanceof AbortSignal)).toBe(
        true,
      );
    });

    it("keeps the original text when every attempt fails validation", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree, { rejectRewrites: true });
      const updateText = vi.spyOn(
        database.module.get(GenerationService),
        "updateText",
      );

      const result = await service.run(headSubject);
      const stored = await storedByGrammar(result.threadId);
      const updateCount = updateText.mock.calls.length;

      updateText.mockRestore();

      expect(updateCount).toBe(0);
      expect(stored).toHaveLength(48);
      expect(
        stored.filter(({ text }) => text === "I welcome code0"),
      ).toHaveLength(2);
    });

    it("keeps the affirmation and finishes the run when its rewrite call fails", async () => {
      expect.hasAssertions();

      answerWithSlots(duplicateAtSlotThree, {
        rewrite: () => {
          throw new Error("the model timed out");
        },
      });

      const result = await service.run(headSubject);
      const stored = await storedByGrammar(result.threadId);

      expect(stored).toHaveLength(48);
      expect(
        stored.filter(({ text }) => text === "I welcome code0"),
      ).toHaveLength(2);
      expect(result.validationFailures).toStrictEqual(
        expect.arrayContaining([
          expect.stringContaining("the model timed out"),
        ]),
      );
      expect(result.distinctness.knownRepeats).toHaveLength(1);
    });

    it("never has more than the maximum concurrency in flight across rewrites", async () => {
      expect.hasAssertions();

      let inFlight = 0;
      let peakInFlight = 0;

      answerWithSlots((slot) => `I welcome code${Math.floor(slot / 2)}`, {
        rewrite: async () => {
          inFlight += 1;
          peakInFlight = Math.max(peakInFlight, inFlight);
          await new Promise((resolve) => {
            setImmediate(resolve);
          });
          inFlight -= 1;

          return rewritten();
        },
      });

      const result = await service.run(headSubject);
      const counts = await callCounts(result.threadId);

      expect(counts["rewrite_affirmation"]).toBe(24);
      expect(peakInFlight).toBeLessThanOrEqual(4);
      expect(peakInFlight).toBeGreaterThan(1);
    });
  });
});
