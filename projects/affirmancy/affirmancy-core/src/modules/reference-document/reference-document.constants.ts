import { Annotation } from "@langchain/langgraph";

import { RESEARCH_STATE } from "../research-graph/research-graph.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The node that writes the reference document from the sources. */
export const GENERATE_DOCUMENT_NODE = "generate_document";

/** The research state plus the reference document the graph writes. */
export const REFERENCE_DOCUMENT_STATE = Annotation.Root({
  ...RESEARCH_STATE.spec,
  /** The reference document, in Markdown. */
  document: Annotation<string>(),
});
