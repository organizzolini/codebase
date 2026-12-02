import { Annotation } from "@langchain/langgraph";

import { RESEARCH_STATE } from "../research-graph/research-graph.constants";

import type { TokenUsage } from "@codebase/inference";

// ♟️ Constants

/** The node that writes the semantic document from the sources. */
export const GENERATE_SEMANTIC_DOCUMENT_NODE = "generate_semantic_document";

/** The research state plus the semantic document the graph writes. */
export const SEMANTIC_GRAPH_STATE = Annotation.Root({
  ...RESEARCH_STATE.spec,
  /** The semantic document, in Markdown. */
  document: Annotation<string>(),
  /** The tokens the model call used. */
  tokenUsage: Annotation<TokenUsage>(),
});
