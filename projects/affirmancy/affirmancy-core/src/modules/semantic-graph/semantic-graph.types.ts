import type { SEMANTIC_GRAPH_STATE } from "./semantic-graph.constants";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** The run's thread, its document and the tokens used. */
export interface SemanticGraphRun {
  readonly document: string;
  /** The LangGraph thread that holds the whole run; `view-run` reads it. */
  readonly threadId: string;
  readonly tokenUsage: TokenUsage;
}

/** The state a semantic graph node reads. */
export type SemanticGraphState = typeof SEMANTIC_GRAPH_STATE.State;

/** What a semantic graph node returns to merge into the state. */
export type SemanticGraphUpdate = typeof SEMANTIC_GRAPH_STATE.Update;
