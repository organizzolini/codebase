import type { LexemeResult } from "../../lexeme-card.types";
import type { UseLexemeWordsResult } from "./use-lexeme-words.types";

// 🧩 Hook

/**
 * Words a lexeme's heading, frequency and part of speech.
 */
export function useLexemeWords(): UseLexemeWordsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { chooseHeading, describeFrequency, describePartOfSpeech };
}

// 🔏 Private Functions

/** Leaves out of a card's heading whatever was not chosen. */
function chooseHeading(
  result: LexemeResult,
  parts: ReadonlySet<string>,
): Pick<LexemeResult, "inflection" | "principalParts"> {
  return {
    inflection: parts.has("inflection") ? (result.inflection ?? null) : null,
    principalParts: parts.has("principal-parts") ? result.principalParts : [],
  };
}

/** Says how many times the library uses a lexeme. */
function describeFrequency(frequency: number): string {
  if (frequency === 0) {
    return "Not in the library";
  }

  const times = frequency === 1 ? "time" : "times";

  return `${frequency.toLocaleString("en-US")} ${times} in the library`;
}

/** The API names parts of speech in camel case, such as `properNoun`. */
function describePartOfSpeech(partOfSpeech: string): string {
  return partOfSpeech.replaceAll(/([A-Z])/gu, " $1").toLowerCase();
}
