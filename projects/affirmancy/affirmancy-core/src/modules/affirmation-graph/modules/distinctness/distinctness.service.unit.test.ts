import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";

import { DistinctnessService } from "./distinctness.service";

import type { AffirmationGraphState } from "../../affirmation-graph-node.types";

const moduleOptions = {
  mocks: [InferenceService],
  providers: [PromptService],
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

describe(DistinctnessService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DistinctnessService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(DistinctnessService);
  });

  it("returns no groups for 48 distinct lines and still counts the round", async () => {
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

  it("drops a label that names no line and falls back to the first member as keeper", async () => {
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

  it("skips the judge with no stored lines and still counts the round", async () => {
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
});
