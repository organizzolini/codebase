import type { CommandOptionValue } from "../../lexico-ingestion.types";

// 🏷️ Types

/** Lemma bound: a value, `true` for a bare flag, or absent. */
export interface DictionaryCommandOptions {
  endLemma?: CommandOptionValue;
  startLemma?: CommandOptionValue;
}
