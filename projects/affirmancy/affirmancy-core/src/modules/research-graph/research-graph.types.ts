import type { PromptSubject } from "../prompt/prompt.types";
import type {
  RESEARCH_STATE,
  THREAD_APPLICATION,
  THREAD_KIND,
} from "./research-graph.constants";
import type { SubjectType } from "@codebase/affirmancy-db";
import type { ThreadStart } from "@codebase/inference";
import type { BaseCheckpointSaver } from "@langchain/langgraph";

// 🏷️ Types

/** The state a node reads. */
export type ResearchState = typeof RESEARCH_STATE.State;

/** What a graph needs to start a thread. */
export interface ResearchThreadStart {
  readonly checkpointer: BaseCheckpointSaver;
  /** The thread id and the metadata to invoke the graph with. */
  readonly configuration: ThreadStart["configuration"];
  readonly subject: PromptSubject;
  readonly subjectId: string;
  readonly subjectType: SubjectType;
  readonly threadId: string;
}

/** What a node returns to merge into the state. */
export type ResearchUpdate = typeof RESEARCH_STATE.Update;

/** The kind stamped on a thread's metadata. */
export type ThreadKind = typeof THREAD_KIND;

/** What a thread is about, saved on each of its checkpoints. */
export interface ThreadMetadata {
  readonly application: typeof THREAD_APPLICATION;
  readonly kind: ThreadKind;
  readonly subjectId: string;
  readonly subjectSlug: string;
  readonly subjectType: SubjectType;
}
