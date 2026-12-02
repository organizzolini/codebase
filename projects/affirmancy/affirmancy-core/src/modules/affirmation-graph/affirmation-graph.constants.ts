import { Annotation } from "@langchain/langgraph";

import { RESEARCH_STATE } from "../research-graph/research-graph.constants";

import type {
  CombinationOutcome,
  GeneratedAffirmation,
  GrammarCombination,
} from "./affirmation-graph.types";
import type { TokenUsage } from "@codebase/inference";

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

/** The nodes the graph adds after research, named as the Python pipeline named them. */
export const AFFIRMATION_GRAPH_NODES = {
  analyzeDocument: "analyze_document",
  analyzeSources: "analyze_sources",
  finishCombination: "finish_combination",
  generateAffirmations: "generate_affirmations",
  generateDocument: "generate_document",
  validateAffirmations: "validate_affirmations",
} as const;

/** Token counts before any call. */
export const NO_TOKEN_USAGE: TokenUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
};

/**
 * The research state plus everything the affirmation pipeline produces. The
 * per-combination fields (`attempt`, `candidates`, `keptCount`,
 * `rejectedCount`, `attemptPassed`) belong to the combination at
 * `combinationIndex` and reset when `finish_combination` moves to the next.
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
  /** The latest attempt's stored affirmations. */
  candidates: Annotation<readonly GeneratedAffirmation[]>({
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
  /** Affirmations of the current combination that passed both validators, across attempts. */
  keptCount: Annotation<number>({
    default: () => 0,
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
  /** Every model call so far, added up. */
  tokenUsage: Annotation<TokenUsage>({
    default: () => NO_TOKEN_USAGE,
    reducer: (current, update) => ({
      inputTokens: current.inputTokens + update.inputTokens,
      outputTokens: current.outputTokens + update.outputTokens,
      totalTokens: current.totalTokens + update.totalTokens,
    }),
  }),
  /** Every rejection so far, as `[grammar] 'text': reason`. */
  validationFailures: Annotation<readonly string[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
});
