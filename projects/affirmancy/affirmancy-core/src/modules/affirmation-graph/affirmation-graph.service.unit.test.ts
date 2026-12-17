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

import {
  distinctnessVerdictSchema,
  facetAssignmentSchema,
} from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import { AFFIRMATION_RECURSION_LIMIT } from "./affirmation-graph.constants";
import { AffirmationGraphService } from "./affirmation-graph.service";
import { DistinctnessService } from "./modules/distinctness/distinctness.service";
import { FacetAssignmentService } from "./modules/facet-assignment/facet-assignment.service";
import { FacetTurnService } from "./modules/facet-turn/facet-turn.service";
import { GrammarBranchService } from "./modules/grammar-branch/grammar-branch.service";

import type { Facet } from "../prompt/prompt.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "./affirmation-graph-node.types";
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
    FacetAssignmentService,
    FacetTurnService,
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
    judgedAffirmations: [],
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

/** Builds the service over a thread whose grammars wrote the given affirmations; a rewrite passes only for `rewrittenIds`. */
async function buildThread(
  affirmationsByGrammar: Record<string, StoredAffirmation[]>,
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
    Object.keys(affirmationsByGrammar).map((id) => grammarRow(id)),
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
  built
    .mock(ResearchGraphService)
    .invokeThread.mockImplementation(async (_threadId, invocation) =>
      invocation(),
    );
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

    if (schema === distinctnessVerdictSchema) {
      return { output: { groups: [] }, usage: THREAD_USAGE };
    }

    return schema === facetAssignmentSchema
      ? { output: { assignments: [] }, usage: THREAD_USAGE }
      : { output: { facets: THREAD_FACETS }, usage: THREAD_USAGE };
  });
  built
    .mock(GrammarBranchService)
    .writeGrammar.mockImplementation(async ({ grammar, grammarIndex }) => {
      await Promise.resolve();
      const affirmations = affirmationsByGrammar[grammar.id] ?? [];

      return {
        modelCalls: [],
        outcomes: [
          {
            attempts: 1,
            exhausted: false,
            grammarId: grammar.id,
            grammarIndex,
            keptCount: affirmations.length,
            rejectedCount: 0,
          },
        ],
        reviews: [],
        storedAffirmations: affirmations,
        tokenUsage: THREAD_USAGE,
        validationFailures: [],
      };
    });
  built
    .mock(GrammarBranchService)
    .rewriteAffirmation.mockImplementation(async ({ replacing }) => {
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

  describe("writeFacets", () => {
    const usage = { inputTokens: 300, outputTokens: 80, totalTokens: 380 };

    /** Writes facets for `grammarCount` grammars with the model answering `facets`. */
    async function writeWith(
      facets: readonly Facet[],
      grammarCount: number,
    ): Promise<{
      accepts: (count: number) => boolean;
      update: AffirmationGraphUpdate;
    }> {
      const { instance, mock } = await buildTestingModule(
        AffirmationGraphService,
        {
          ...moduleOptions,
          mocks: [GrammarBranchService, InferenceService, ResearchGraphService],
          providers: [...moduleOptions.providers, PromptService],
        },
      );
      const inference = mock(InferenceService);

      inference.generateStructured.mockResolvedValueOnce({
        output: { facets },
        usage,
      });

      const update = await instance.writeFacets({
        ...emptyState(),
        grammars: Array.from({ length: grammarCount }, (_, index) => ({
          emoji: "1",
          examples: [],
          id: `grammar-${index}`,
          name: "One",
          note: "first",
        })),
      });
      const schema = inference.generateStructured.mock.calls[0]?.[1];

      return {
        accepts: (count) =>
          schema?.safeParse({ facets: facetsOf(count) }).success === true,
        update,
      };
    }

    /** The facets `facet 0` to `facet <count - 1>`. */
    function facetsOf(count: number): Facet[] {
      return Array.from({ length: count }, (_, index) => ({
        imagery: `imagery ${index}`,
        lesson: `lesson ${index}`,
        name: `facet ${index}`,
      }));
    }

    it("records the model call and returns only the facets", async () => {
      expect.hasAssertions();

      const { update } = await writeWith(facetsOf(5), 2);

      expect(update.facets).toStrictEqual(facetsOf(5));
      expect(update.grammarFacets).toBeUndefined();
      expect(update.modelCalls).toStrictEqual([
        expect.objectContaining({ stage: "write_facets", tier: "analytical" }),
      ]);
      expect(update.tokenUsage).toStrictEqual(usage);
    });

    it.each([
      [16, 24],
      [1, 3],
    ])(
      "refuses an answer for %i grammars with fewer than %i facets",
      async (grammarCount, minimum) => {
        expect.hasAssertions();

        const { accepts } = await writeWith(facetsOf(minimum), grammarCount);

        expect(accepts(minimum - 1)).toBe(false);
        expect(accepts(minimum)).toBe(true);
      },
    );

    it("keeps the first of two facets with one name", async () => {
      expect.hasAssertions();

      const { update } = await writeWith([...facetsOf(3), ...facetsOf(1)], 1);

      expect(update.facets).toStrictEqual(facetsOf(3));
    });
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

  it("run shows a grammar what another wrote from a facet they share, and a rewrite what its round has written", async () => {
    expect.hasAssertions();

    const written: StoredAffirmation[] = ["grammar-1", "grammar-2"].map(
      (grammarId) => ({
        facetName: "facet 0",
        grammarId,
        id: grammarId,
        rank: 1,
        text: "I am steady",
      }),
    );
    const built = await buildThread(
      { "grammar-1": written.slice(0, 1), "grammar-2": written.slice(1) },
      ["grammar-2"],
    );

    await built.instance.run({
      subjectId: "subject-1",
      subjectType: "color",
    });

    const branch = built.mock(GrammarBranchService);
    const [first, second] = branch.writeGrammar.mock.calls;

    // Both grammars have both facets, so the second waits for the first.
    expect(first?.[0].affirmations).toStrictEqual([]);
    expect(second?.[0].affirmations).toStrictEqual(
      written.filter(({ grammarId }) => grammarId === first?.[0].grammar.id),
    );
    expect(
      branch.rewriteAffirmation.mock.calls[0]?.[0].affirmations,
    ).toHaveLength(2);
  });

  it("run lets a grammar swap a stuck facet for one it does not have", async () => {
    expect.hasAssertions();

    const built = await buildThread({ "grammar-1": [] });
    const unassigned = {
      imagery: "imagery 3",
      lesson: "lesson 3",
      name: "facet 3",
    };
    const swaps: unknown[] = [];

    built
      .mock(InferenceService)
      .generateStructured.mockImplementation(async (_tier, schema) => {
        await Promise.resolve();

        if (schema === distinctnessVerdictSchema) {
          return { output: { groups: [] }, usage: THREAD_USAGE };
        }

        return schema === facetAssignmentSchema
          ? {
              output: {
                assignments: [{ facetLabels: [1, 2, 3], grammarLabel: 1 }],
              },
              usage: THREAD_USAGE,
            }
          : {
              output: {
                facets: [
                  ...THREAD_FACETS,
                  { imagery: "imagery 2", lesson: "lesson 2", name: "facet 2" },
                  unassigned,
                ],
              },
              usage: THREAD_USAGE,
            };
      });
    built
      .mock(GrammarBranchService)
      .writeGrammar.mockImplementation(async ({ swapFacet }) => {
        await Promise.resolve();
        swaps.push(swapFacet("facet 0"));

        return {
          modelCalls: [],
          outcomes: [],
          reviews: [],
          storedAffirmations: [],
          tokenUsage: THREAD_USAGE,
          validationFailures: [],
        };
      });

    await built.instance.run(
      { subjectId: "subject-1", subjectType: "color" },
      { grammarIds: ["grammar-1"] },
    );

    expect(swaps).toStrictEqual([{ affirmations: [], facet: unassigned }]);
  });

  it("run writes the grammars in a shuffled order", async () => {
    expect.hasAssertions();

    const built = await buildThread({ "grammar-1": [], "grammar-2": [] });

    vi.spyOn(built.module.get(FacetTurnService), "shuffle").mockImplementation(
      (items) => items.toReversed(),
    );

    const result = await built.instance.run({
      subjectId: "subject-1",
      subjectType: "color",
    });

    expect(
      built
        .mock(GrammarBranchService)
        .writeGrammar.mock.calls.map(([{ grammar }]) => grammar.id),
    ).toStrictEqual(["grammar-2", "grammar-1"]);
    expect(result.outcomes.map(({ grammarId }) => grammarId)).toStrictEqual([
      "grammar-1",
      "grammar-2",
    ]);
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

  it("allows the research, analyses, facet writing and matching and the one fan-out, with headroom", () => {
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

  it("run maps each known repeat to the final texts of its affirmations, skipping an id with no stored affirmation", async () => {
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
