import { Annotation } from "@langchain/langgraph";

import type { PromptSubject } from "../prompt/prompt.types";

// ♟️ Constants

/** The node that researches the subject, as the Python pipeline named it. */
export const SEARCH_SOURCES_NODE = "search_sources";

/**
 * What every graph that starts with research holds. A graph spreads `.spec`
 * into its own `Annotation.Root` and adds what it produces, so its nodes and
 * these share one state.
 */
export const RESEARCH_STATE = Annotation.Root({
  /** The search the research ran, from the subject's prompt. */
  query: Annotation<string>(),
  /** The run every node stores its rows under. */
  runId: Annotation<string>(),
  /** The researched pages rendered for the prompts' `sources` input. */
  sources: Annotation<string>(),
  /** The subject, with its category loaded. */
  subject: Annotation<PromptSubject>(),
});
