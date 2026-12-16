import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";
import { FacetAssignmentService } from "../facet-assignment/facet-assignment.service";

import { DistinctnessService } from "./distinctness.service";

import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "../../affirmation-graph-node.types";
import type {
  IdentifiedGrammar,
  StoredAffirmation,
} from "../../affirmation-graph.types";

const moduleOptions = {
  mocks: [InferenceService],
  providers: [FacetAssignmentService, PromptService],
};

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
    ...overrides,
  };
}

/** A stored affirmation of the given grammar with the given id, rank and text. */
function stored(
  id: string,
  grammarId: string,
  rank: number,
  text: string,
): StoredAffirmation {
  return { grammarId, id, rank, text };
}

describe(DistinctnessService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(DistinctnessService);
  });

  it("returns no groups for 48 distinct affirmations and still counts the round", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("maps the judge's groups and keeps its call", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("drops a label that names no affirmation and falls back to the first member as keeper", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("skips the judge with no stored affirmations and still counts the round", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("keeps the duplicate check's groups and records the failure when the judge call fails", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("rethrows a failed judge call once the run has aborted", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("leaves the groups out of the known repeats while rewrites remain", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  it("records the groups still clashing after the last rewrite as known repeats", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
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

  describe("the duplicate check", () => {
    /** The groups the duplicate check finds in the affirmations, with a judge that finds none. */
    async function groupsOf(
      storedAffirmations: StoredAffirmation[],
      grammars: IdentifiedGrammar[] = [],
    ): Promise<unknown> {
      const { instance, mock } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );

      mock(InferenceService).generateStructured.mockResolvedValueOnce({
        output: { groups: [] },
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
      });

      const update = await instance.checkDistinctness(
        distinctnessState({ grammars, storedAffirmations }),
      );

      return update.clashGroups;
    }

    it('groups the repeated "We trust the unknown together" affirmations (two ids, keeper the earlier one)', async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "We trust the unknown together"),
          stored("b", "two", 1, "We trust the unknown together"),
        ]),
      ).resolves.toStrictEqual([
        { keeperId: "a", memberIds: ["a", "b"], reason: "the same text" },
      ]);
    });

    it('groups affirmations with the same content words ("I trust the unknown" and "I will trust the unknown")', async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "I trust the unknown"),
          stored("b", "one", 2, "I will trust the unknown"),
        ]),
      ).resolves.toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "overlapping content words",
        },
      ]);
    });

    it("groups affirmations that only differ by grammar words, which the unfiltered overlap would miss", async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "Shown the way"),
          stored("b", "one", 2, "I will have been shown the way"),
        ]),
      ).resolves.toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "overlapping content words",
        },
      ]);
    });

    it('keeps "I trust the unknown" and "I fear the unknown" apart, since they share one content word of three', async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "I trust the unknown"),
          stored("b", "one", 2, "I fear the unknown"),
        ]),
      ).resolves.toStrictEqual([]);
    });

    it("groups two affirmations that share exactly the overlap threshold, three content words of five", async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "Ember tide stone river"),
          stored("b", "one", 2, "Ember tide stone ocean"),
        ]),
      ).resolves.toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "overlapping content words",
        },
      ]);
    });

    it("puts three affirmations in one group when the first matches the second and the second the third, but the first not the third", async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "Ember tide stone river"),
          stored("b", "one", 2, "Tide stone river harbor"),
          stored("c", "one", 3, "Stone river harbor lantern"),
        ]),
      ).resolves.toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b", "c"],
          reason: "overlapping content words",
        },
      ]);
    });

    it("leaves distinct affirmations alone (the dog, the cliff, the white rose)", async () => {
      expect.hasAssertions();

      await expect(
        groupsOf([
          stored("a", "one", 1, "The dog guards the gate"),
          stored("b", "one", 2, "The cliff holds the wind"),
          stored("c", "one", 3, "The white rose opens slowly"),
        ]),
      ).resolves.toStrictEqual([]);
    });

    it("keeps the affirmation of the earlier grammar, then the lower rank, as the keeper", async () => {
      expect.hasAssertions();

      const grammars = [
        { emoji: "1", examples: [], id: "two", name: "Two", note: "" },
        { emoji: "2", examples: [], id: "one", name: "One", note: "" },
      ];

      await expect(
        groupsOf(
          [
            stored("a", "one", 2, "I hold the sea"),
            stored("b", "two", 2, "I hold the sea"),
            stored("c", "one", 1, "I hold the sea"),
            stored("d", "two", 1, "I hold the sea"),
          ],
          grammars,
        ),
      ).resolves.toStrictEqual([
        {
          keeperId: "d",
          memberIds: ["d", "b", "c", "a"],
          reason: "the same text",
        },
      ]);
    });
  });

  describe("keeping the judge's approvals", () => {
    const before = [
      stored("a", "one", 1, "first of all"),
      stored("b", "one", 2, "second to none"),
      stored("c", "one", 3, "third time lucky"),
    ];
    const rewritten = [
      ...before.slice(0, 2),
      stored("c", "one", 3, "a quiet stone remembers"),
    ];

    /** What a check after the given state finds, when the judge groups the given labels. */
    async function checkAfter(
      state: Partial<AffirmationGraphState>,
      affirmationLabels: number[],
      keeperLabel: number,
    ): Promise<AffirmationGraphUpdate> {
      const { instance, mock } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );

      mock(InferenceService).generateStructured.mockResolvedValueOnce({
        output: {
          groups: [{ affirmationLabels, keeperLabel, reason: "same" }],
        },
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
      });

      return instance.checkDistinctness(
        distinctnessState({ judgedAffirmations: before, ...state }),
      );
    }

    it("drops a pair the last check passed when neither text changed", async () => {
      expect.hasAssertions();

      const update = await checkAfter(
        { storedAffirmations: rewritten },
        [1, 2],
        1,
      );

      expect(update.clashGroups).toStrictEqual([]);
      expect(update.judgedAffirmations).toStrictEqual(rewritten);
    });

    it("keeps a pair the last check flagged, though neither text changed", async () => {
      expect.hasAssertions();

      const clashGroups = [
        { keeperId: "a", memberIds: ["a", "b"], reason: "same" },
      ];
      const update = await checkAfter(
        { clashGroups, storedAffirmations: before },
        [1, 2],
        1,
      );

      expect(update.clashGroups).toStrictEqual(clashGroups);
    });

    it("keeps a flagged pair when the judge adds an affirmation that had passed", async () => {
      expect.hasAssertions();

      const clashGroups = [
        { keeperId: "b", memberIds: ["b", "c"], reason: "same" },
      ];
      const update = await checkAfter(
        { clashGroups, storedAffirmations: before },
        [1, 2, 3],
        1,
      );

      expect(update.clashGroups).toStrictEqual(clashGroups);
    });

    it("rewrites only the new text when it repeats affirmations that had passed", async () => {
      expect.hasAssertions();

      const update = await checkAfter(
        { storedAffirmations: rewritten },
        [1, 2, 3],
        3,
      );

      expect(update.clashGroups).toStrictEqual([
        { keeperId: "a", memberIds: ["a", "c"], reason: "same" },
      ]);
    });

    it("approves nothing when the judge fails", async () => {
      expect.hasAssertions();

      const { instance, mock } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );

      mock(InferenceService).generateStructured.mockRejectedValueOnce(
        new Error("the model timed out"),
      );

      const update = await instance.checkDistinctness(
        distinctnessState({
          judgedAffirmations: before,
          storedAffirmations: before,
        }),
      );

      expect(update.judgedAffirmations).toStrictEqual([]);
    });
  });

  describe("merging the judge's groups", () => {
    /** The groups checking the affirmations gives, when the judge answers with the given groups. */
    async function mergedGroups(
      storedAffirmations: StoredAffirmation[],
      judged: {
        affirmationLabels: number[];
        keeperLabel: number;
        reason: string;
      }[],
    ): Promise<unknown> {
      const { instance, mock } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );

      mock(InferenceService).generateStructured.mockResolvedValueOnce({
        output: { groups: judged },
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
      });

      const update = await instance.checkDistinctness(
        distinctnessState({ storedAffirmations }),
      );

      return update.clashGroups;
    }

    const affirmations = [
      stored("a", "one", 1, "first of all"),
      stored("b", "one", 2, "second to none"),
      stored("c", "one", 3, "third time lucky"),
      stored("d", "one", 4, "fourth wall breaks"),
    ];

    it("ignores unknown ids and groups of one and fixes a keeper outside its group", async () => {
      expect.hasAssertions();

      await expect(
        mergedGroups(affirmations, [
          { affirmationLabels: [1, 2, 99], keeperLabel: 4, reason: "r1" },
          { affirmationLabels: [3, 98], keeperLabel: 3, reason: "r2" },
        ]),
      ).resolves.toStrictEqual([
        { keeperId: "a", memberIds: ["a", "b"], reason: "r1" },
      ]);
    });

    it("merges a judged group and a deterministic group that share an affirmation", async () => {
      expect.hasAssertions();

      await expect(
        mergedGroups(
          [
            stored("a", "one", 1, "I hold the sea"),
            stored("b", "one", 2, "I hold the sea"),
            stored("c", "one", 3, "a tide that asks nothing"),
          ],
          [{ affirmationLabels: [2, 3], keeperLabel: 2, reason: "same core" }],
        ),
      ).resolves.toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b", "c"],
          reason: "the same text; same core",
        },
      ]);
    });
  });

  describe("clashRewriteInputs", () => {
    it("gives every rewrite of a round a different least-used facet", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );
      const inputs = instance.clashRewriteInputs(
        distinctnessState({
          clashGroups: [
            { keeperId: "a", memberIds: ["a", "b", "c"], reason: "same" },
          ],
          facets: [
            { imagery: "i0", lesson: "l0", name: "Ember" },
            { imagery: "i1", lesson: "l1", name: "Tide" },
            { imagery: "i2", lesson: "l2", name: "Stone" },
          ],
          grammars: [
            { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
          ],
          storedAffirmations: [
            { ...stored("a", "one", 1, "I glow"), facetName: "Ember" },
            { ...stored("b", "one", 2, "I glow on"), facetName: "Ember" },
            { ...stored("c", "one", 3, "I glow still"), facetName: "Tide" },
          ],
        }),
      );

      expect(
        inputs.map(({ assignedFacetName }) => assignedFacetName),
      ).toStrictEqual(["Stone", "Tide"]);
      expect(inputs.map(({ avoid }) => avoid)).toStrictEqual([
        ["I glow", "I glow still"],
        ["I glow", "I glow on"],
      ]);
    });

    it("never gives a rewrite a facet another affirmation of its grammar has", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );
      const inputs = instance.clashRewriteInputs(
        distinctnessState({
          clashGroups: [
            { keeperId: "d", memberIds: ["d", "a", "b"], reason: "same" },
          ],
          facets: [
            { imagery: "i0", lesson: "l0", name: "Ember" },
            { imagery: "i1", lesson: "l1", name: "Tide" },
            { imagery: "i2", lesson: "l2", name: "Stone" },
          ],
          grammars: [
            { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
            { emoji: "2", examples: [], id: "two", name: "Two", note: "n" },
          ],
          storedAffirmations: [
            { ...stored("a", "one", 1, "I glow"), facetName: "Ember" },
            { ...stored("b", "one", 2, "I flow"), facetName: "Tide" },
            { ...stored("c", "one", 3, "I stand"), facetName: "Stone" },
            { ...stored("d", "two", 1, "We glow"), facetName: "Ember" },
            { ...stored("e", "two", 2, "We burn"), facetName: "Ember" },
          ],
        }),
      );

      // Tide and Stone are used least, but the first grammar has both.
      expect(
        inputs.map(({ assignedFacetName }) => assignedFacetName),
      ).toStrictEqual(["Ember", "Tide"]);
    });

    it("counts tagged affirmations per facet, and skips untagged ones", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );
      const [input] = instance.clashRewriteInputs(
        distinctnessState({
          clashGroups: [
            { keeperId: "a", memberIds: ["a", "d"], reason: "same" },
          ],
          facets: [
            { imagery: "i0", lesson: "l0", name: "Ember" },
            { imagery: "i1", lesson: "l1", name: "Tide" },
            { imagery: "i2", lesson: "l2", name: "Stone" },
          ],
          grammars: [
            { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
          ],
          storedAffirmations: [
            { ...stored("a", "one", 1, "I glow"), facetName: "Ember" },
            { ...stored("b", "one", 2, "I glow again"), facetName: "Ember" },
            { ...stored("c", "one", 3, "I rise"), facetName: "Tide" },
            stored("d", "one", 4, "I wait with no facet"),
          ],
        }),
      );

      expect(input?.facetUsage).toStrictEqual([
        { count: 2, facetName: "Ember" },
        { count: 1, facetName: "Tide" },
        { count: 0, facetName: "Stone" },
      ]);
    });

    it("gives no facet when there are none", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );
      const inputs = instance.clashRewriteInputs(
        distinctnessState({
          clashGroups: [
            { keeperId: "a", memberIds: ["a", "b", "c"], reason: "same" },
          ],
          grammars: [
            { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
          ],
          storedAffirmations: [
            stored("a", "one", 1, "I glow"),
            stored("b", "one", 2, "I glow on"),
            stored("c", "one", 3, "I glow still"),
          ],
        }),
      );

      expect(
        inputs.map(({ assignedFacetName }) => assignedFacetName),
      ).toStrictEqual([undefined, undefined]);
    });

    it("fails for a clash group that names an id with no stored affirmation", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        DistinctnessService,
        moduleOptions,
      );

      expect(() =>
        instance.clashRewriteInputs(
          distinctnessState({
            clashGroups: [
              { keeperId: "a", memberIds: ["a", "gone"], reason: "same" },
            ],
            grammars: [
              { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
            ],
            storedAffirmations: [stored("a", "one", 1, "I hold the sea")],
          }),
        ),
      ).toThrow("There is no stored affirmation with the id gone");
    });
  });

  it("records the text of a judge failure that is not an error", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockRejectedValueOnce(
      "fetch failed",
    );

    const update = await instance.checkDistinctness(
      distinctnessState({
        storedAffirmations: [stored("a", "one", 1, "I hold the sea")],
      }),
    );

    expect(update.validationFailures).toStrictEqual([
      "Distinctness judge failed: fetch failed",
    ]);
  });

  it("keeps affirmations apart that have no content words at all", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { groups: [] },
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    });

    const update = await instance.checkDistinctness(
      distinctnessState({
        storedAffirmations: [
          stored("a", "one", 1, "I am"),
          stored("b", "one", 2, "You are"),
        ],
      }),
    );

    expect(update.clashGroups).toStrictEqual([]);
  });

  it("asks a rewrite to avoid nothing for a group member with no stored text", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
    );
    const [input] = instance.clashRewriteInputs(
      distinctnessState({
        clashGroups: [
          { keeperId: "gone", memberIds: ["gone", "a"], reason: "same" },
        ],
        grammars: [
          { emoji: "1", examples: [], id: "one", name: "One", note: "n" },
        ],
        storedAffirmations: [stored("a", "one", 1, "I hold the sea")],
      }),
    );

    expect(input?.avoid).toStrictEqual([""]);
  });
});
