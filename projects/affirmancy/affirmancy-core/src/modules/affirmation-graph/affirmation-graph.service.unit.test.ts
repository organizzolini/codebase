import { createMock } from "@golevelup/ts-vitest";
import { MemorySaver } from "@langchain/langgraph";
import { describe, expect, it } from "vitest";

import {
  getRepositoryToken,
  Grammar,
  GrammarExample,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writtenFacetsSchema } from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import { AffirmationGraphService } from "./affirmation-graph.service";
import { DistinctnessService } from "./modules/distinctness/distinctness.service";
import { GrammarBranchService } from "./modules/grammar-branch/grammar-branch.service";

import type { AffirmationGraphState } from "./affirmation-graph-node.types";
import type { StoredAffirmation } from "./affirmation-graph.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { Repository } from "typeorm";

const moduleOptions = {
  mocks: [
    DistinctnessService,
    GrammarBranchService,
    InferenceService,
    PromptService,
    ResearchGraphService,
  ],
  providers: [
    { provide: getRepositoryToken(Grammar), useValue: createMock() },
    { provide: getRepositoryToken(GrammarExample), useValue: createMock() },
  ],
};

/** A grammar row with every axis value empty, as the database returns it. */
function grammarRow(id: string): Grammar {
  return Object.assign(new Grammar(), {
    aspect: null,
    deixis: null,
    emoji: "1",
    form: null,
    id,
    mood: null,
    name: `Grammar ${id}`,
    note: "note",
    number: null,
    person: null,
    polarity: null,
    slug: id,
    tense: null,
    voice: null,
  });
}

const THREAD_USAGE = { inputTokens: 5, outputTokens: 5, totalTokens: 10 };
const THREAD_FACETS = [
  { imagery: "imagery 0", lesson: "lesson 0", name: "facet 0" },
  { imagery: "imagery 1", lesson: "lesson 1", name: "facet 1" },
];

/** Builds the service over a thread whose grammars wrote the given lines; a rewrite passes only for `rewrittenIds`. */
async function buildThread(
  linesByGrammar: Record<string, StoredAffirmation[]>,
  rewrittenIds: readonly string[] = [],
): Promise<BuiltTestingModule<AffirmationGraphService>> {
  const built = await buildTestingModule(
    AffirmationGraphService,
    moduleOptions,
  );
  const grammars: DeepMocked<Repository<Grammar>> = built.module.get(
    getRepositoryToken(Grammar),
  );
  const examples: DeepMocked<Repository<GrammarExample>> = built.module.get(
    getRepositoryToken(GrammarExample),
  );
  const inference = built.mock(InferenceService);

  grammars.find.mockResolvedValue(
    Object.keys(linesByGrammar).map((id) => grammarRow(id)),
  );
  examples.find.mockResolvedValue([]);
  built.mock(ResearchGraphService).beginThread.mockResolvedValue({
    checkpointer: new MemorySaver(),
    configuration: { configurable: { thread_id: "thread-1" } },
    subject: { name: "Head", typeName: "Color" },
    subjectId: "subject-1",
    subjectType: "color",
    threadId: "thread-1",
  });
  built.mock(ResearchGraphService).searchSources.mockResolvedValue({
    query: "query",
    sources: "sources",
  });
  inference.generate.mockResolvedValue({
    output: "text",
    usage: THREAD_USAGE,
  });
  inference.generateStructured.mockImplementation(async (_tier, schema) => {
    await Promise.resolve();

    return schema === writtenFacetsSchema
      ? { output: { facets: THREAD_FACETS }, usage: THREAD_USAGE }
      : { output: { groups: [] }, usage: THREAD_USAGE };
  });
  built
    .mock(GrammarBranchService)
    .writeGrammar.mockImplementation(async ({ grammar, grammarIndex }) => {
      await Promise.resolve();
      const lines = linesByGrammar[grammar.id] ?? [];

      return {
        modelCalls: [],
        outcomes: [
          {
            attempts: 1,
            exhausted: false,
            grammarId: grammar.id,
            grammarIndex,
            keptCount: lines.length,
            rejectedCount: 0,
          },
        ],
        reviews: [],
        storedAffirmations: lines,
        tokenUsage: THREAD_USAGE,
        validationFailures: [],
      };
    });
  built
    .mock(DistinctnessService)
    .rewriteClash.mockImplementation(async ({ replacing }) => {
      await Promise.resolve();
      const passed = rewrittenIds.includes(replacing.id);

      return {
        modelCalls: [],
        reviews: [],
        rewrittenCount: passed ? 1 : 0,
        storedAffirmations: passed
          ? [{ ...replacing, text: "I am whole" }]
          : [],
        tokenUsage: THREAD_USAGE,
        validationFailures: [],
      };
    });

  return built;
}

/** A complete state for the distinctness check, with the given fields overridden. */
function distinctnessState(
  overrides: Partial<AffirmationGraphState>,
): AffirmationGraphState {
  return {
    clashGroups: [],
    distinctnessRounds: 0,
    document: "",
    documentAnalysis: "",
    facets: [],
    grammarFacets: [],
    grammars: [],
    knownRepeats: [],
    modelCalls: [],
    outcomes: [],
    query: "",
    reviews: [],
    rewrittenCount: 0,
    sourceAnalysis: "",
    sources: "",
    storedAffirmations: [],
    subject: { name: "Head", typeName: "Color" },
    subjectId: "subject-1",
    subjectType: "color",
    threadId: "thread-1",
    tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    validationFailures: [],
    ...overrides,
  };
}

describe(AffirmationGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AffirmationGraphService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(AffirmationGraphService);
  });

  it("writeFacets records the model call and returns grammarFacets with one entry per grammar", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );
    const facets = Array.from({ length: 5 }, (_, index) => ({
      imagery: `imagery ${index}`,
      lesson: `lesson ${index}`,
      name: `facet ${index}`,
    }));
    const usage = { inputTokens: 300, outputTokens: 80, totalTokens: 380 };
    const grammar = {
      emoji: "1",
      examples: [],
      id: "one",
      name: "One",
      note: "first",
    };

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { facets },
      usage,
    });

    const update = await instance.writeFacets({
      clashGroups: [],
      distinctnessRounds: 0,
      document: "",
      documentAnalysis: "THE BRIEF",
      facets: [],
      grammarFacets: [],
      grammars: [grammar, { ...grammar, id: "two" }],
      knownRepeats: [],
      modelCalls: [],
      outcomes: [],
      query: "",
      reviews: [],
      rewrittenCount: 0,
      sourceAnalysis: "",
      sources: "",
      storedAffirmations: [],
      subject: { name: "Head", typeName: "Color" },
      subjectId: "subject-1",
      subjectType: "color",
      threadId: "thread-1",
      tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      validationFailures: [],
    });

    expect(update.facets).toStrictEqual(facets);
    expect(update.grammarFacets).toHaveLength(2);
    expect(update.modelCalls).toStrictEqual([
      expect.objectContaining({ stage: "write_facets", tier: "analytical" }),
    ]);
    expect(update.tokenUsage).toStrictEqual(usage);
  });

  it("checkDistinctness returns no groups for 48 distinct lines and still counts the round", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );
    const usage = { inputTokens: 900, outputTokens: 40, totalTokens: 940 };
    const grammars = Array.from({ length: 16 }, (_, grammar) => ({
      emoji: "1",
      examples: [],
      id: `grammar-${grammar}`,
      name: `Grammar ${grammar}`,
      note: "note",
    }));
    const storedAffirmations = grammars.flatMap((grammar, grammarIndex) =>
      [1, 2, 3].map((rank) => ({
        grammarId: grammar.id,
        id: `affirmation-${grammarIndex}-${rank}`,
        rank,
        text: `affirmation ${grammarIndex * 3 + rank}`,
      })),
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { groups: [] },
      usage,
    });

    const update = await instance.checkDistinctness(
      distinctnessState({
        distinctnessRounds: 0,
        grammars,
        storedAffirmations,
      }),
    );

    expect(storedAffirmations).toHaveLength(48);
    expect(update.clashGroups).toStrictEqual([]);
    expect(update.distinctnessRounds).toBe(1);
    expect(update.modelCalls).toStrictEqual([
      expect.objectContaining({
        stage: "check_distinctness",
        tier: "analytical",
      }),
    ]);
    expect(update.tokenUsage).toStrictEqual(usage);
  });

  it("checkDistinctness maps the judge's groups and keeps its call", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );
    const grammars = [
      { emoji: "1", examples: [], id: "one", name: "One", note: "first" },
      { emoji: "2", examples: [], id: "two", name: "Two", note: "second" },
    ];
    const storedAffirmations = [
      { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
      { grammarId: "two", id: "b", rank: 1, text: "A tide that asks nothing" },
      { grammarId: "two", id: "c", rank: 2, text: "The stone remembers" },
    ];

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: {
        groups: [
          {
            affirmationLabels: [2, 1],
            keeperLabel: 2,
            reason: "same sea",
          },
        ],
      },
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    });

    const update = await instance.checkDistinctness(
      distinctnessState({ grammars, storedAffirmations }),
    );

    expect(update.clashGroups).toStrictEqual([
      { keeperId: "b", memberIds: ["a", "b"], reason: "same sea" },
    ]);
    expect(update.modelCalls).toStrictEqual([
      expect.objectContaining({
        stage: "check_distinctness",
        tier: "analytical",
      }),
    ]);
  });

  it("checkDistinctness drops a label that names no line and falls back to the first member as keeper", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );
    const grammars = [
      { emoji: "1", examples: [], id: "one", name: "One", note: "first" },
    ];
    const storedAffirmations = [
      { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
      { grammarId: "one", id: "b", rank: 2, text: "A tide that asks nothing" },
      { grammarId: "one", id: "c", rank: 3, text: "The stone remembers" },
    ];

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: {
        groups: [
          {
            affirmationLabels: [2, 9, 3],
            keeperLabel: 0,
            reason: "same weight",
          },
        ],
      },
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    });

    const update = await instance.checkDistinctness(
      distinctnessState({ grammars, storedAffirmations }),
    );

    expect(update.clashGroups).toStrictEqual([
      { keeperId: "b", memberIds: ["b", "c"], reason: "same weight" },
    ]);
  });

  it("run fails before the thread starts when the database has no grammar", async () => {
    expect.hasAssertions();

    const { instance } = await buildThread({});

    await expect(
      instance.run({ subjectId: "subject-1", subjectType: "color" }),
    ).rejects.toThrow("There are no grammars");
  });

  it("checkDistinctness skips the judge with no stored lines and still counts the round", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );

    const update = await instance.checkDistinctness(
      distinctnessState({ distinctnessRounds: 2 }),
    );

    expect(mock(InferenceService).generateStructured).not.toHaveBeenCalled();
    expect(update).toStrictEqual(
      expect.objectContaining({
        clashGroups: [],
        distinctnessRounds: 3,
        modelCalls: [],
      }),
    );
  });

  it("checkDistinctness keeps the duplicate check's groups and records the failure when the judge call fails", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );

    mock(InferenceService).generateStructured.mockRejectedValueOnce(
      new TypeError("fetch failed"),
    );

    const update = await instance.checkDistinctness(
      distinctnessState({
        storedAffirmations: [
          { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
          { grammarId: "one", id: "b", rank: 2, text: "I hold the sea" },
        ],
      }),
    );

    expect(update.clashGroups).toStrictEqual([
      expect.objectContaining({ keeperId: "a", memberIds: ["a", "b"] }),
    ]);
    expect(update.distinctnessRounds).toBe(1);
    expect(update.modelCalls).toStrictEqual([]);
    expect(update.validationFailures).toStrictEqual([
      "Distinctness judge failed: fetch failed",
    ]);
  });

  it("checkDistinctness rethrows a failed judge call once the run has aborted", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );
    const controller = new AbortController();

    controller.abort();
    mock(InferenceService).generateStructured.mockRejectedValueOnce(
      new Error("aborted"),
    );

    await expect(
      instance.checkDistinctness(
        distinctnessState({
          storedAffirmations: [
            { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
          ],
        }),
        controller.signal,
      ),
    ).rejects.toThrow("aborted");
  });

  it("checkDistinctness leaves the groups out of the known repeats while rewrites remain", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { groups: [] },
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    });

    const update = await instance.checkDistinctness(
      distinctnessState({
        distinctnessRounds: 2,
        storedAffirmations: [
          { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
          { grammarId: "one", id: "b", rank: 2, text: "I hold the sea" },
        ],
      }),
    );

    expect(update.clashGroups).toHaveLength(1);
    expect(update.knownRepeats).toStrictEqual([]);
  });

  it("checkDistinctness records the groups still clashing after the last rewrite as known repeats", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          DistinctnessService,
          GrammarBranchService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { groups: [] },
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    });

    const update = await instance.checkDistinctness(
      distinctnessState({
        distinctnessRounds: 3,
        storedAffirmations: [
          { grammarId: "one", id: "a", rank: 1, text: "I hold the sea" },
          { grammarId: "one", id: "b", rank: 2, text: "I hold the sea" },
        ],
      }),
    );

    expect(update.knownRepeats).toStrictEqual(update.clashGroups);
    expect(update.knownRepeats).toStrictEqual([
      expect.objectContaining({ keeperId: "a", memberIds: ["a", "b"] }),
    ]);
  });

  it("run returns the distinctness report", async () => {
    expect.hasAssertions();

    const built = await buildThread(
      {
        "grammar-1": [
          { grammarId: "grammar-1", id: "a", rank: 1, text: "I am steady" },
          { grammarId: "grammar-1", id: "b", rank: 2, text: "I begin anew" },
        ],
        "grammar-2": [
          { grammarId: "grammar-2", id: "c", rank: 1, text: "I am steady" },
          { grammarId: "grammar-2", id: "d", rank: 2, text: "I begin anew" },
        ],
      },
      ["c"],
    );

    const result = await built.instance.run({
      subjectId: "subject-1",
      subjectType: "color",
    });

    expect(result.distinctness).toStrictEqual({
      knownRepeats: [{ texts: ["I begin anew", "I begin anew"] }],
      rewrittenCount: 1,
      rounds: 4,
    });
  });

  it("run reports one distinctness round and no known repeats for a single grammar", async () => {
    expect.hasAssertions();

    const built = await buildThread({
      "grammar-1": [
        { grammarId: "grammar-1", id: "a", rank: 1, text: "I am steady" },
        { grammarId: "grammar-1", id: "b", rank: 2, text: "I begin anew" },
      ],
    });

    const result = await built.instance.run(
      { subjectId: "subject-1", subjectType: "color" },
      { grammarIds: ["grammar-1"] },
    );

    expect(result.distinctness).toStrictEqual({
      knownRepeats: [],
      rewrittenCount: 0,
      rounds: 1,
    });
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(AffirmationGraphService, moduleOptions);
  });
});
