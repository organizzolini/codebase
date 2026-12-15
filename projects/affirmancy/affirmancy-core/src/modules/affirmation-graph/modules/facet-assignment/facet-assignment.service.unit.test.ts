import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writtenFacetsSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";

import { FacetAssignmentService } from "./facet-assignment.service";

import type { Facet } from "../../../prompt/prompt.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "../../affirmation-graph-node.types";

const moduleOptions = {
  mocks: [InferenceService],
  providers: [PromptService],
};
const USAGE = { inputTokens: 300, outputTokens: 80, totalTokens: 380 };

/** Assigns with the model answering `assignments` for `grammarCount` grammars and six facets. */
async function assignWith(
  assignments: readonly { facetLabels: number[]; grammarLabel: number }[],
  grammarCount = 2,
): Promise<number[][]> {
  const { instance, mock } = await buildTestingModule(
    FacetAssignmentService,
    moduleOptions,
  );

  mock(InferenceService).generateStructured.mockResolvedValueOnce({
    output: { assignments },
    usage: USAGE,
  });

  const update = await instance.assignFacets(
    stateOf(grammarCount, facetsOf(6)),
  );

  return numbersOf(update);
}

/** The facets `facet 1` to `facet <count>`. */
function facetsOf(count: number): Facet[] {
  return Array.from({ length: count }, (_, index) => ({
    imagery: `imagery ${index + 1}`,
    lesson: `lesson ${index + 1}`,
    name: `facet ${index + 1}`,
  }));
}

/** The numbers of the facets each grammar got: `facet 4` is 4. */
function numbersOf(update: AffirmationGraphUpdate): number[][] {
  return writtenFacetsSchema.shape.facets
    .array()
    .parse(update.grammarFacets)
    .map((facets) =>
      facets.map(({ name }) => Number(name.replace("facet ", ""))),
    );
}

/** A state with the given number of grammars and the given facets. */
function stateOf(
  grammarCount: number,
  facets: readonly Facet[],
): AffirmationGraphState {
  return {
    clashGroups: [],
    distinctnessRounds: 0,
    document: "",
    documentAnalysis: "",
    facets,
    grammarFacets: [],
    grammars: Array.from({ length: grammarCount }, (_, index) => ({
      emoji: "1",
      examples: [],
      id: `grammar-${index + 1}`,
      name: `Grammar ${index + 1}`,
      note: "note",
    })),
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

describe(FacetAssignmentService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(FacetAssignmentService);
  });

  it("assignFacets turns a valid answer into grammarFacets in grammar order and records the call", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: {
        assignments: [
          { facetLabels: [4, 5, 6], grammarLabel: 2 },
          { facetLabels: [3, 1, 2], grammarLabel: 1 },
        ],
      },
      usage: USAGE,
    });

    const update = await instance.assignFacets(stateOf(2, facetsOf(6)));

    expect(numbersOf(update)).toStrictEqual([
      [3, 1, 2],
      [4, 5, 6],
    ]);
    expect(update.modelCalls).toStrictEqual([
      expect.objectContaining({ stage: "assign_facets", tier: "analytical" }),
    ]);
    expect(update.tokenUsage).toStrictEqual(USAGE);
    expect(update.validationFailures).toBeUndefined();
    expect(mock(InferenceService).generateStructured).toHaveBeenCalledWith(
      "analytical",
      expect.anything(),
      expect.objectContaining({ timeoutMilliseconds: 300_000 }),
    );
  });

  it.each([
    [
      "drops an unknown grammar or facet label",
      [
        { facetLabels: [99, 2, 0, 3], grammarLabel: 1 },
        { facetLabels: [4, 5, 6], grammarLabel: 2 },
        { facetLabels: [1, 2, 3], grammarLabel: 7 },
      ],
      [
        [2, 3, 1],
        [4, 5, 6],
      ],
    ],
    [
      "drops a facet repeated within a grammar",
      [
        { facetLabels: [1, 1, 2, 3], grammarLabel: 1 },
        { facetLabels: [4, 4, 5], grammarLabel: 2 },
      ],
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
    ],
    [
      "drops labels past three",
      [
        { facetLabels: [1, 2, 3, 4], grammarLabel: 1 },
        { facetLabels: [4, 5, 6], grammarLabel: 2 },
      ],
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
    ],
    [
      "fills a missing grammar with the least-used facets",
      [{ facetLabels: [1, 2, 3], grammarLabel: 1 }],
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
    ],
    [
      "fills a grammar with fewer than three from the least-used facets",
      [
        { facetLabels: [1], grammarLabel: 1 },
        { facetLabels: [4, 5, 6], grammarLabel: 2 },
      ],
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
    ],
    [
      "drops a facet that would make two grammars share a second one",
      [
        { facetLabels: [1, 2, 3], grammarLabel: 1 },
        { facetLabels: [1, 2, 4], grammarLabel: 2 },
      ],
      [
        [1, 2, 3],
        [1, 4, 5],
      ],
    ],
    [
      "rebuilds a grammar given the same facets as an earlier one",
      [
        { facetLabels: [1, 2, 3], grammarLabel: 1 },
        { facetLabels: [1, 2, 3], grammarLabel: 2 },
      ],
      [
        [1, 2, 3],
        [1, 4, 5],
      ],
    ],
    [
      "keeps the first entry of a grammar listed twice",
      [
        { facetLabels: [1, 2, 3], grammarLabel: 1 },
        { facetLabels: [4, 5, 6], grammarLabel: 1 },
      ],
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
    ],
  ])(
    "assignFacets repairs the answer: %s",
    async (_name, assignments, wanted) => {
      expect.hasAssertions();

      await expect(assignWith(assignments)).resolves.toStrictEqual(wanted);
    },
  );

  it("assignFacets reuses the least-used facet first when the list is short", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { assignments: [] },
      usage: USAGE,
    });

    const update = await instance.assignFacets(stateOf(2, facetsOf(4)));

    expect(numbersOf(update)).toStrictEqual([
      [1, 2, 3],
      [4, 1, 2],
    ]);
  });

  it("assignFacets fills so that no two grammars share more than one facet", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { assignments: [] },
      usage: USAGE,
    });

    const update = await instance.assignFacets(stateOf(3, facetsOf(7)));

    expect(numbersOf(update)).toStrictEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7, 1, 4],
    ]);
  });

  it("assignFacets repeats the least-used facet when the grammar has every facet already", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { assignments: [{ facetLabels: [2], grammarLabel: 1 }] },
      usage: USAGE,
    });

    const update = await instance.assignFacets(stateOf(1, facetsOf(2)));

    expect(numbersOf(update)).toStrictEqual([[2, 1, 1]]);
  });

  it("assignFacets fills every grammar by least use and records the failure when the call fails", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockRejectedValueOnce(
      new Error("boom"),
    );

    const update = await instance.assignFacets(stateOf(3, facetsOf(7)));

    expect(numbersOf(update)).toStrictEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7, 1, 4],
    ]);
    expect(update.validationFailures).toStrictEqual([
      "Facet assignment failed: boom",
    ]);
    expect(update.modelCalls).toBeUndefined();
  });

  it("assignFacets gives every line its own facet in the fallback when there are as many facets as lines", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockRejectedValueOnce(
      new Error("boom"),
    );

    const update = await instance.assignFacets(stateOf(16, facetsOf(48)));

    expect(update.grammarFacets).toHaveLength(16);
    expect(new Set(numbersOf(update).flat()).size).toBe(48);
  });

  it("assignFacets rethrows when the run was aborted", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );
    const controller = new AbortController();

    mock(InferenceService).generateStructured.mockImplementationOnce(
      async () => {
        await Promise.resolve();
        controller.abort();
        throw new Error("aborted");
      },
    );

    await expect(
      instance.assignFacets(stateOf(2, facetsOf(4)), controller.signal),
    ).rejects.toThrow("aborted");
  });

  it('throws "There are no facets to assign" in the fallback when there are no facets', async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      FacetAssignmentService,
      moduleOptions,
    );

    mock(InferenceService).generateStructured.mockRejectedValueOnce(
      new Error("boom"),
    );

    await expect(instance.assignFacets(stateOf(1, []))).rejects.toThrow(
      "There are no facets to assign",
    );
  });

  describe("reserveFacets", () => {
    const usage = [
      { count: 2, facetName: "a" },
      { count: 1, facetName: "b" },
      { count: 1, facetName: "c" },
    ];

    it("takes the least-used facet, the first listed among ties, and counts each as one more use", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        FacetAssignmentService,
        moduleOptions,
      );

      expect(instance.reserveFacets(usage, 4)).toStrictEqual([
        "b",
        "c",
        "a",
        "b",
      ]);
      expect(usage[1]).toStrictEqual({ count: 1, facetName: "b" });
    });

    it("never takes an excluded facet", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        FacetAssignmentService,
        moduleOptions,
      );

      expect(instance.reserveFacets(usage, 2, ["b"])).toStrictEqual(["c", "a"]);
    });

    it("returns nothing for a slot when every facet is excluded", async () => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(
        FacetAssignmentService,
        moduleOptions,
      );

      expect(instance.reserveFacets(usage, 1, ["a", "b", "c"])).toStrictEqual([
        undefined,
      ]);
    });
  });
});
