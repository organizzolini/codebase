import type { SEMANTIC_GRAPH_STATE } from "./semantic-graph.constants";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** What a run of the graph produced: the stored run, its document and the tokens it used. */
export interface SemanticGraphRun {
  readonly document: string;
  readonly runId: string;
  readonly tokenUsage: TokenUsage;
}

/** The state a semantic graph node reads. */
export type SemanticGraphState = typeof SEMANTIC_GRAPH_STATE.State;

/** What a semantic graph node returns to merge into the state. */
export type SemanticGraphUpdate = typeof SEMANTIC_GRAPH_STATE.Update;
