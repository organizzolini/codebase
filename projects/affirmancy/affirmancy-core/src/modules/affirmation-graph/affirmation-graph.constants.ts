import { Annotation } from "@langchain/langgraph";

import { RESEARCH_STATE } from "../research-graph/research-graph.constants";

import { upsertStoredAffirmations } from "./modules/grammar-branch/grammar-branch.utilities";

import type { Facet } from "../prompt/prompt.types";
import type {
  AffirmationReview,
  IdentifiedGrammar,
  IndexedGrammarOutcome,
  StoredAffirmation,
} from "./affirmation-graph.types";
import type { ClashGroup } from "./modules/distinctness/distinctness.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Attempts per grammar, counting the first: the Python pipeline's `stop_after_attempt(6)`. */
export const AFFIRMATION_MAXIMUM_ATTEMPTS = 6;

/** Rejections a grammar takes on one facet before it swaps the facet. */
export const AFFIRMATION_MAXIMUM_FACET_REJECTIONS = 2;

/** Affirmations kept per grammar: the generation prompt asks for exactly three. */
export const AFFIRMATIONS_PER_GRAMMAR = 3;

/** Most affirmations one facet serves: 48 affirmations need 24 facets. */
export const AFFIRMATIONS_PER_FACET = 2;

/** Grammars, or rewrites, written at once; the rest wait for a turn. */
export const AFFIRMATION_MAXIMUM_CONCURRENCY = 4;

/** Rewrite rounds a thread runs, each followed by a distinctness check. */
export const AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS = 3;

/** Supersteps a thread may take: two per rewrite round, plus headroom. */
export const AFFIRMATION_RECURSION_LIMIT =
  16 + 2 * AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS;

/** The wait after the first failed attempt, in milliseconds. */
export const AFFIRMATION_MINIMUM_DELAY_MILLISECONDS = 1000;

/** The longest wait between attempts, in milliseconds. */
export const AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS = 10_000;

/** The nodes added after research, named as in the Python pipeline. */
export const AFFIRMATION_GRAPH_NODES = {
  analyzeDocument: "analyze_document",
  analyzeSources: "analyze_sources",
  assignFacets: "assign_facets",
  checkDistinctness: "check_distinctness",
  generateDocument: "generate_document",
  rewriteClashes: "rewrite_clashes",
  writeFacets: "write_facets",
  writeGrammar: "write_grammar",
} as const;

/** Research state plus the pipeline's fields. */
export const AFFIRMATION_GRAPH_STATE = Annotation.Root({
  ...RESEARCH_STATE.spec,
  /** The grammars to write for, in order. */
  grammars: Annotation<readonly IdentifiedGrammar[]>(),
  /** The reference document, in Markdown. */
  document: Annotation<string>(),
  /** The analysis of the reference document the affirmation prompt reads. */
  documentAnalysis: Annotation<string>(),
  /** The subject's facets, as the facet writer listed them. */
  facets: Annotation<readonly Facet[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** The facets each grammar gets, one per affirmation, in grammar order. */
  grammarFacets: Annotation<readonly (readonly Facet[])[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** How each finished grammar went, tagged with its position in `grammars`. */
  outcomes: Annotation<readonly IndexedGrammarOutcome[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
  /** Every affirmation stored so far, by id; a grammar's branch adds its own. */
  storedAffirmations: Annotation<readonly StoredAffirmation[]>({
    default: () => [],
    reducer: (current, update) => upsertStoredAffirmations(current, update),
  }),
  /** The groups of clashing affirmations the latest distinctness check found, each keeper first. */
  clashGroups: Annotation<readonly ClashGroup[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** The affirmations as the judge last saw them; none when its last call failed. */
  judgedAffirmations: Annotation<readonly StoredAffirmation[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** How many distinctness checks have run. */
  distinctnessRounds: Annotation<number>({
    default: () => 0,
    reducer: (_current, update) => update,
  }),
  /** The clashing groups that were still there after the last distinctness round; they stay as written. */
  knownRepeats: Annotation<readonly ClashGroup[]>({
    default: () => [],
    reducer: (_current, update) => update,
  }),
  /** How many clashing affirmations the rewrites have changed, summed over the rounds. */
  rewrittenCount: Annotation<number>({
    default: () => 0,
    reducer: (current, update) => current + update,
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
