import type { AffirmationGraphState } from "../src/modules/affirmation-graph/affirmation-graph-node.types";

/** A complete, empty graph state, with the given fields overridden. */
export function graphState(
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
