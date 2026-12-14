import { createMock } from "@golevelup/ts-vitest";
import { MemorySaver } from "@langchain/langgraph";
import { describe, expect, it, vi } from "vitest";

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

import { AFFIRMATION_RECURSION_LIMIT } from "./affirmation-graph.constants";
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
    GrammarBranchService,
    InferenceService,
    PromptService,
    ResearchGraphService,
  ],
  providers: [
    DistinctnessService,
    { provide: getRepositoryToken(Grammar), useValue: createMock() },
    { provide: getRepositoryToken(GrammarExample), useValue: createMock() },
  ],
};

/** A thread state with nothing in it. */
function emptyState(): AffirmationGraphState {
  return {
    clashGroups: [],
    distinctnessRounds: 0,
    document: "",
    documentAnalysis: "THE BRIEF",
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
  };
}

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
    .mock(GrammarBranchService)
    .rewriteLine.mockImplementation(async ({ replacing }) => {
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
        mocks: [GrammarBranchService, InferenceService, ResearchGraphService],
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

  it("run fails before the thread starts when the database has no grammar", async () => {
    expect.hasAssertions();

    const { instance } = await buildThread({});

    await expect(
      instance.run({ subjectId: "subject-1", subjectType: "color" }),
    ).rejects.toThrow("There are no grammars");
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

  describe("writeFacets handing facets to grammars", () => {
    /** The facets each grammar got, by name, when the model wrote `facetCount` facets for `grammarCount` grammars. */
    async function assignedNames(
      facetCount: number,
      grammarCount: number,
    ): Promise<string[][]> {
      const { instance, mock } = await buildTestingModule(
        AffirmationGraphService,
        {
          ...moduleOptions,
          mocks: [GrammarBranchService, InferenceService, ResearchGraphService],
          providers: [...moduleOptions.providers, PromptService],
        },
      );

      mock(InferenceService).generateStructured.mockResolvedValueOnce({
        output: {
          facets: Array.from({ length: facetCount }, (_, index) => ({
            imagery: `imagery ${index}`,
            lesson: `lesson ${index}`,
            name: `facet ${index}`,
          })),
        },
        usage: THREAD_USAGE,
      });

      const update = await instance.writeFacets({
        ...emptyState(),
        grammars: Array.from({ length: grammarCount }, (_, index) => ({
          emoji: "1",
          examples: [],
          id: `grammar-${index}`,
          name: `Grammar ${index}`,
          note: "note",
        })),
      });

      return writtenFacetsSchema.shape.facets
        .array()
        .parse(update.grammarFacets)
        .map((facets) => facets.map(({ name }) => name));
    }

    it("gives every line its own facet when there are as many facets as lines", async () => {
      expect.hasAssertions();

      const names = await assignedNames(48, 16);

      expect(names).toHaveLength(16);
      expect(new Set(names.flat()).size).toBe(48);
    });

    it("repeats facets as far apart as possible", async () => {
      expect.hasAssertions();

      const grammarFacets = await assignedNames(12, 16);
      const names = grammarFacets.flat();

      for (const name of new Set(names)) {
        const lines = names.flatMap((current, line) =>
          current === name ? [line] : [],
        );
        const [first = 0] = lines;

        expect(lines).toStrictEqual([
          first,
          first + 12,
          first + 24,
          first + 36,
        ]);
      }
    });

    it("still returns three facets per grammar when facets are fewer than lines", async () => {
      expect.hasAssertions();

      await expect(assignedNames(2, 1)).resolves.toStrictEqual([
        ["facet 0", "facet 1", "facet 0"],
      ]);
    });

    it('throws "There are no facets to assign" for an empty list', async () => {
      expect.hasAssertions();

      await expect(assignedNames(0, 1)).rejects.toThrow(
        "There are no facets to assign",
      );
    });
  });

  it("allows the research, analyses, facet writing and the one fan-out, with headroom", () => {
    expect(AFFIRMATION_RECURSION_LIMIT).toBe(22);
  });

  it("facetsOfGrammar fails for a position that has no facets", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      AffirmationGraphService,
      moduleOptions,
    );

    expect(() => instance.facetsOfGrammar(emptyState(), 2)).toThrow(
      "There are no facets at position 2",
    );
  });

  it("run hands each grammar to its branch with its examples and only the name and rule of each axis value", async () => {
    expect.hasAssertions();

    const built = await buildThread({ "grammar-1": [] });
    const row = Object.assign(new Grammar(), {
      emoji: "⭐",
      id: "grammar-1",
      mood: {
        createdAt: new Date(0),
        id: "mood-1",
        name: "Indicative",
        note: "States a fact",
      },
      name: "Present Indicative",
      note: "Asserts a present state",
      tense: null,
    });

    built.module
      .get<DeepMocked<Repository<Grammar>>>(getRepositoryToken(Grammar))
      .find.mockResolvedValue([row]);
    built.module
      .get<DeepMocked<Repository<GrammarExample>>>(
        getRepositoryToken(GrammarExample),
      )
      .find.mockResolvedValue([
        Object.assign(new GrammarExample(), {
          parent: row,
          text: "I am {adjective}",
        }),
        Object.assign(new GrammarExample(), {
          parent: row,
          text: "I {verb}",
        }),
      ]);

    await built.instance.run({ subjectId: "subject-1", subjectType: "color" });

    expect(built.mock(GrammarBranchService).writeGrammar).toHaveBeenCalledWith(
      expect.objectContaining({
        grammar: {
          aspect: undefined,
          deixis: undefined,
          emoji: "⭐",
          examples: ["I am {adjective}", "I {verb}"],
          form: undefined,
          id: "grammar-1",
          mood: { name: "Indicative", note: "States a fact" },
          name: "Present Indicative",
          note: "Asserts a present state",
          number: undefined,
          person: undefined,
          polarity: undefined,
          tense: null,
          voice: undefined,
        },
      }),
    );
  });

  it("run maps each known repeat to the final texts of its lines, skipping an id with no stored line", async () => {
    expect.hasAssertions();

    const built = await buildThread({
      "grammar-1": [
        { grammarId: "grammar-1", id: "a", rank: 1, text: "I am steady" },
        { grammarId: "grammar-1", id: "c", rank: 2, text: "I begin anew" },
      ],
    });

    vi.spyOn(
      built.module.get(DistinctnessService),
      "checkDistinctness",
    ).mockResolvedValue({
      clashGroups: [],
      distinctnessRounds: 1,
      knownRepeats: [
        {
          keeperId: "c",
          memberIds: ["c", "missing", "a"],
          reason: "the same text",
        },
      ],
    });

    const result = await built.instance.run(
      { subjectId: "subject-1", subjectType: "color" },
      { grammarIds: ["grammar-1"] },
    );

    expect(result.distinctness.knownRepeats).toStrictEqual([
      { texts: ["I begin anew", "I am steady"] },
    ]);
  });
});
