import type { REFERENCE_DOCUMENT_STATE } from "./reference-document.constants";

// 🏷️ Types

/** What a run of the graph produced: the stored run and its document. */
export interface ReferenceDocumentRun {
  readonly document: string;
  readonly runId: string;
}

/** The state a reference document node reads. */
export type ReferenceDocumentState = typeof REFERENCE_DOCUMENT_STATE.State;

/** What a reference document node returns to merge into the state. */
export type ReferenceDocumentUpdate = typeof REFERENCE_DOCUMENT_STATE.Update;
