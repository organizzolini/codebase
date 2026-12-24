import { READING_FIELDS } from "./lexeme-card.constants";

import type { MatchedForm } from "./components/lexeme-matched-forms/lexeme-matched-forms.types";
import type {
  LexemeFormRow,
  LexemePart,
  LexemeResult,
} from "./lexeme-card.types";

// 🌎 Public Functions

/** Leaves out of a card's heading whatever was not chosen. */
export function chooseHeading(
  result: LexemeResult,
  parts: ReadonlySet<LexemePart>,
): Pick<LexemeResult, "inflection" | "principalParts"> {
  return {
    inflection: parts.has("inflection") ? (result.inflection ?? null) : null,
    principalParts: parts.has("principal-parts") ? result.principalParts : [],
  };
}

/** Says how many times the library uses a lexeme. */
export function describeFrequency(frequency: number): string {
  if (frequency === 0) {
    return "Not in the library";
  }

  const times = frequency === 1 ? "time" : "times";

  return `${frequency.toLocaleString("en-US")} ${times} in the library`;
}

/** The API names parts of speech in camel case, such as `properNoun`. */
export function describePartOfSpeech(partOfSpeech: string): string {
  return partOfSpeech.replaceAll(/([A-Z])/gu, " $1").toLowerCase();
}

/**
 * Finds the written forms of a lexeme that a search matched, each with its distinct readings. A word matches ignoring case and accents, and the host of a word with a split-off enclitic matches too.
 */
export function matchForms(
  forms: readonly LexemeFormRow[],
  query: string,
  enclitic?: null | string,
): MatchedForm[] {
  const terms = new Set(
    normalize(query)
      .split(/\s+/u)
      .filter(Boolean)
      .flatMap((term) =>
        enclitic && term.endsWith(enclitic) && term !== enclitic
          ? [term, term.slice(0, -enclitic.length)]
          : [term],
      ),
  );
  const matches = new Map<string, Map<string, string[]>>();

  for (const form of forms) {
    if (!terms.has(normalize(form.word))) {
      continue;
    }
    const values = READING_FIELDS.flatMap((field) => form[field] ?? []);
    const readings = matches.get(form.word) ?? new Map<string, string[]>();

    readings.set(values.join(" "), values);
    matches.set(form.word, readings);
  }

  return [...matches].map(([text, readings]) => ({
    groups: [...readings.values()],
    text,
  }));
}

// 🔏 Private Functions

/**
 * Lowercases a word and drops its macrons and other accents.
 */
function normalize(word: string): string {
  return word.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase();
}
