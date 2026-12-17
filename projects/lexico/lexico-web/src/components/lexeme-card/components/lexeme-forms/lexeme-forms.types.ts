import type { LexemeFormRow } from "../../lexeme-card.types";

// 🏷️ Types

/**
 * Where loading a lexeme's forms stands.
 */
export type FormsState =
  | { rows: LexemeFormRow[]; status: "loaded" }
  | { status: "error" }
  | { status: "idle" }
  | { status: "loading" };
