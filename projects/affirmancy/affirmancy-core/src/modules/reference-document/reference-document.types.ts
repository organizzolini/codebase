import type { REFERENCE_DOCUMENT_STATE } from "./reference-document.constants";
import type { TokenUsage } from "@codebase/inference";

// 🏷️ Types

/** The run's thread, its document and the tokens used. */
export interface ReferenceDocumentRun {
  readonly document: string;
  /** The LangGraph thread that holds the whole run; `view-run` reads it. */
  readonly threadId: string;
  readonly tokenUsage: TokenUsage;
}

/** The state a reference document node reads. */
export type ReferenceDocumentState = typeof REFERENCE_DOCUMENT_STATE.State;

/** What a reference document node returns to merge into the state. */
export type ReferenceDocumentUpdate = typeof REFERENCE_DOCUMENT_STATE.Update;
