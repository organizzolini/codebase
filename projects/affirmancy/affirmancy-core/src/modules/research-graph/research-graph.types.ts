import type { PromptSubject } from "../prompt/prompt.types";
import type {
  RESEARCH_STATE,
  RUN_APPLICATION,
  RUN_KINDS,
} from "./research-graph.constants";
import type { ThreadStart } from "@codebase/inference";
import type { BaseCheckpointSaver } from "@langchain/langgraph";

// 🏷️ Types

/** The state a node reads. */
export type ResearchState = typeof RESEARCH_STATE.State;

/** What a node returns to merge into the state. */
export type ResearchUpdate = typeof RESEARCH_STATE.Update;

/** Which graph a run was of. */
export type RunKind = (typeof RUN_KINDS)[number];

/** What a run is about, saved on each of its checkpoints. */
export interface RunMetadata {
  readonly application: typeof RUN_APPLICATION;
  readonly categorySlug: string;
  readonly kind: RunKind;
  readonly subjectId: string;
  readonly subjectSlug: string;
}

/** What a graph needs to start a run: where to save it and what to invoke with. */
export interface RunStart {
  readonly checkpointer: BaseCheckpointSaver;
  /** The thread id and the metadata to invoke the graph with. */
  readonly configuration: ThreadStart["configuration"];
  readonly subject: PromptSubject;
  readonly subjectId: string;
  readonly threadId: string;
}
