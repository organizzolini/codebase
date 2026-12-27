import type { LexemeFormRow } from "../../../lexeme-card/lexeme-card.types";

// 🏷️ Types

/** The reader of a lemma's forms. */
export interface UseFormLoaderResult {
  /** Load forms. */
  loadForms: (id: string, signal?: AbortSignal) => Promise<LexemeFormRow[]>;
}
