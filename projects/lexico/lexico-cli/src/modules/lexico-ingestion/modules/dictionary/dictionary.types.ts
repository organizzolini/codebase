import type { CommandOptionValue } from "../../lexico-ingestion.types";

// 🏷️ Types

/** Lemma bound: a value, `true` for a bare flag, or absent. */
export interface DictionaryCommandOptions {
  end?: CommandOptionValue;
  start?: CommandOptionValue;
}
