import type { PromptMessage } from "../prompt/prompt.types";
import type { ModelCall } from "../research-graph/research-graph-call.types";
import type { SEARCH_SOURCES_NODE } from "../research-graph/research-graph.constants";
import type {
  AFFIRMATION_GRAPH_NODES,
  AFFIRMATION_GRAPH_STATE,
} from "./affirmation-graph.constants";
import type {
  IdentifiedGrammar,
  ValidationCriterion,
} from "./affirmation-graph.types";
import type { InferenceTier } from "@codebase/inference";
import type {
  CompiledStateGraph,
  START,
  StateGraph,
} from "@langchain/langgraph";

// 🏷️ Types

/** The graph with every node registered and no edge yet. */
export type AffirmationGraphBuilder = StateGraph<
  typeof AFFIRMATION_GRAPH_STATE.spec,
  AffirmationGraphState,
  AffirmationGraphUpdate,
  AffirmationGraphNodeName
>;

/** The state a node reads. */
export type AffirmationGraphState = typeof AFFIRMATION_GRAPH_STATE.State;

/** What a node returns to merge into the state. */
export type AffirmationGraphUpdate = typeof AFFIRMATION_GRAPH_STATE.Update;

/** The graph as compiled. */
export type CompiledAffirmationGraph = CompiledStateGraph<
  AffirmationGraphState,
  AffirmationGraphUpdate,
  AffirmationGraphNodeName,
  typeof AFFIRMATION_GRAPH_STATE.spec,
  typeof AFFIRMATION_GRAPH_STATE.spec
>;

/** A text-writing model call's answer and the record of the call. */
export interface DocumentResult {
  readonly call: ModelCall;
  readonly text: string;
}

/** A text-writing model call. */
export interface DocumentStep {
  readonly messages: PromptMessage[];
  readonly stage: string;
  readonly tier: InferenceTier;
}

/** One check of one affirmation against one criterion. */
export interface ValidationStep {
  readonly criterion: ValidationCriterion;
  readonly grammar: IdentifiedGrammar;
  readonly state: AffirmationGraphState;
  readonly text: string;
}

/** What a node of the graph is called, `START` included. */
type AffirmationGraphNodeName =
  | (typeof AFFIRMATION_GRAPH_NODES)[keyof typeof AFFIRMATION_GRAPH_NODES]
  | typeof SEARCH_SOURCES_NODE
  | typeof START;
