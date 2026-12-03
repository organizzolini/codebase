import { Annotation } from "@langchain/langgraph";

import { RESEARCH_STATE } from "../research-graph/research-graph.constants";

import type {
  AffirmationReview,
  CombinationOutcome,
  GrammarCombination,
} from "./affirmation-graph.types";

// ♟️ Constants

/** Injection token for the wait between a combination's attempts. */
export const AFFIRMATION_RETRY_DELAY = Symbol("AFFIRMATION_RETRY_DELAY");

/** Attempts per combination, counting the first: the Python pipeline's `stop_after_attempt(6)`. */
export const AFFIRMATION_MAXIMUM_ATTEMPTS = 6;

/** Affirmations kept per combination: the generation prompt asks for exactly three. */
export const AFFIRMATIONS_PER_COMBINATION = 3;

/** The wait after the first failed attempt, in milliseconds. */
export const AFFIRMATION_MINIMUM_DELAY_MILLISECONDS = 1000;

/** The longest wait between attempts, in milliseconds. */
export const AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS = 10_000;

/** The nodes added after research, named as in the Python pipeline. */
export const AFFIRMATION_GRAPH_NODES = {
  analyzeDocument: "analyze_document",
  analyzeSources: "analyze_sources",
  finishCombination: "finish_combination",
  generateAffirmations: "generate_affirmations",
  generateDocument: "generate_document",
  validateAffirmations: "validate_affirmations",
} as const;

/**
 * Research state plus the pipeline's fields; per-combination ones reset on
 * `finish_combination`.
 */
export const AFFIRMATION_GRAPH_STATE = Annotation.Root({
  ...RESEARCH_STATE.spec,
  /** Generation attempts made for the current combination. */
  attempt: Annotation<number>({
    default: () => 0,
    reducer: (_current, update) => update,
  }),
  /** Whether the current combination has all its affirmations kept. */
  attemptPassed: Annotation<boolean>({
    default: () => false,
    reducer: (_current, update) => update,
  }),
  /** The latest attempt's affirmations, cleaned, awaiting the validators. */
  candidates: Annotation<readonly string[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** Where the current combination sits in `combinations`. */
  combinationIndex: Annotation<number>({
    default: () => 0,
    reducer: (_current, update) => update,
  }),
  /** The grammatical combinations to write for, in order. */
  combinations: Annotation<readonly GrammarCombination[]>(),
  /** The reference document, in Markdown. */
  document: Annotation<string>(),
  /** The analysis of the reference document the affirmation prompt reads. */
  documentAnalysis: Annotation<string>(),
  /** Affirmations of the current combination that passed both validators, across attempts; stored when it finishes. */
  keptTexts: Annotation<readonly string[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** How each finished combination went. */
  outcomes: Annotation<readonly CombinationOutcome[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
  /** Affirmations of the current combination a validator rejected. */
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
