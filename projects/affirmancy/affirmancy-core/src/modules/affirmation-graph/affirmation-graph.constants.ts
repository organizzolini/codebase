import { Annotation } from "@langchain/langgraph";

import { RESEARCH_STATE } from "../research-graph/research-graph.constants";

import type { Facet } from "../prompt/prompt.types";
import type {
  AffirmationReview,
  GrammarOutcome,
  IdentifiedGrammar,
} from "./affirmation-graph.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Injection token for the wait between a grammar's attempts. */
export const AFFIRMATION_RETRY_DELAY = Symbol("AFFIRMATION_RETRY_DELAY");

/** Attempts per grammar, counting the first: the Python pipeline's `stop_after_attempt(6)`. */
export const AFFIRMATION_MAXIMUM_ATTEMPTS = 6;

/** Affirmations kept per grammar: the generation prompt asks for exactly three. */
export const AFFIRMATIONS_PER_GRAMMAR = 3;

/** The wait after the first failed attempt, in milliseconds. */
export const AFFIRMATION_MINIMUM_DELAY_MILLISECONDS = 1000;

/** The longest wait between attempts, in milliseconds. */
export const AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS = 10_000;

/** The nodes added after research, named as in the Python pipeline. */
export const AFFIRMATION_GRAPH_NODES = {
  analyzeDocument: "analyze_document",
  analyzeSources: "analyze_sources",
  finishGrammar: "finish_grammar",
  generateAffirmations: "generate_affirmations",
  generateDocument: "generate_document",
  planFacets: "plan_facets",
  validateAffirmations: "validate_affirmations",
} as const;

/**
 * Research state plus the pipeline's fields; per-grammar ones reset on
 * `finish_grammar`.
 */
export const AFFIRMATION_GRAPH_STATE = Annotation.Root({
  ...RESEARCH_STATE.spec,
  /** Generation attempts made for the current grammar. */
  attempt: Annotation<number>({
    default: () => 0,
    reducer: (_current, update) => update,
  }),
  /** Whether the current grammar has all its affirmations kept. */
  attemptPassed: Annotation<boolean>({
    default: () => false,
    reducer: (_current, update) => update,
  }),
  /** The latest attempt's affirmations, cleaned, awaiting the validators. */
  candidates: Annotation<readonly string[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** Where the current grammar sits in `grammars`. */
  grammarIndex: Annotation<number>({
    default: () => 0,
    reducer: (_current, update) => update,
  }),
  /** The grammars to write for, in order. */
  grammars: Annotation<readonly IdentifiedGrammar[]>(),
  /** The reference document, in Markdown. */
  document: Annotation<string>(),
  /** The analysis of the reference document the affirmation prompt reads. */
  documentAnalysis: Annotation<string>(),
  /** The subject's facets, as the planner listed them. */
  facets: Annotation<readonly Facet[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** The facets each grammar gets, one per line, in grammar order. */
  grammarFacets: Annotation<readonly (readonly Facet[])[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** Affirmations of the current grammar that passed both validators, across attempts; stored when it finishes. */
  keptTexts: Annotation<readonly string[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** How each finished grammar went. */
  outcomes: Annotation<readonly GrammarOutcome[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
  /** Affirmations of the current grammar a validator rejected. */
  rejectedCount: Annotation<number>({
    default: () => 0,
    reducer: (_current, update) => update,
  }),
  /** The analysis of the researched sources the document prompt reads. */
  sourceAnalysis: Annotation<string>(),
  /** Every affirmation a validator judged, with both verdicts. */
  reviews: Annotation<readonly AffirmationReview[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
  /** Every rejection so far, as `[grammar] 'text': reason`. */
  validationFailures: Annotation<readonly string[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
});
