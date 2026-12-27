import { MATCH_KINDS, READING_FIELDS } from "../../lexeme-card.constants";

import type { MatchedForm } from "../../components/lexeme-matched-forms/lexeme-matched-forms.types";
import type {
  LexemeFormRow,
  LexemeMatchInfo,
  LexemeResult,
  ResultNode,
} from "../../lexeme-card.types";
import type { UseLexemeResultsResult } from "./use-lexeme-results.types";

// 🧩 Hook

/**
 * Maps what the API reads of a lexeme into what a card shows.
 */
export function useLexemeResults(): UseLexemeResultsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { describeMatch, matchForms, toLexemeForms, toLexemeResult };
}

// 🔏 Private Functions

/**
 * Says how a search matched a lexeme, from the API's tier. Prefix matches count extra letters; fuzzy matches carry edit distance.
 */
function describeMatch(match: {
  distance: null | number;
  lemma: string;
  query: string;
  source: string;
}): LexemeMatchInfo {
  const { distance, lemma, query, source } = match;
  const letters = lemma.normalize("NFD").replaceAll(/\p{Diacritic}/gu, "");
  const extraLetters = Math.max(0, letters.length - query.length);

  if (source === "FUZZY") {
    return { distance: distance ?? undefined, kind: "fuzzy" };
  }

  if (source === "PREFIX") {
    return { extraLetters, kind: "prefix" };
  }

  return { kind: MATCH_KINDS[source] ?? "contains" };
}

/**
 * Finds the written forms of a lexeme that a search matched, each with its distinct readings. A word matches ignoring case and accents, and the host of a word with a split-off enclitic matches too.
 */
function matchForms(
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

/**
 * Lowercases a word and drops its macrons and other accents.
 */
function normalize(word: string): string {
  return word.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase();
}

/**
 * A lexeme's forms with the grammar of each beside its kind.
 */
function toLexemeForms(
  lexeme: Pick<ResultNode["lexeme"], "wordForms">,
): LexemeFormRow[] {
  return (lexeme.wordForms?.edges ?? []).map(
    ({
      node: {
        form: { __typename: kind, ...grammar },
        id,
        word,
      },
    }) => ({ ...grammar, id, kind, word }),
  );
}

/**
 * One result as the page shows it, from one as the API returns it.
 */
function toLexemeResult(node: ResultNode, query: string): LexemeResult {
  const { distance, enclitic, lexeme, source } = node;
  const forms = toLexemeForms(lexeme);

  return {
    enclitic: enclitic ?? null,
    etymology: lexeme.etymology,
    forms,
    id: lexeme.id,
    inflection: lexeme.inflection,
    lemma: lexeme.lemma,
    match: describeMatch({
      distance: distance ?? null,
      lemma: lexeme.lemma,
      query,
      source,
    }),
    matchedForms: matchForms(forms, query, enclitic),
    partOfSpeech: lexeme.partOfSpeech,
    principalParts: (lexeme.principalParts?.edges ?? []).flatMap(
      ({ node: part }) => part.text.slice(0, 1),
    ),
    pronunciations: toPronunciations(lexeme),
    source,
    translations: (lexeme.translations?.edges ?? []).map(
      ({ node: translation }) => translation.data,
    ),
  };
}

/**
 * A lexeme's pronunciations, leaving out any without a phonetic spelling.
 */
function toPronunciations(
  lexeme: ResultNode["lexeme"],
): LexemeResult["pronunciations"] {
  return (lexeme.pronunciations?.edges ?? []).flatMap(
    ({ node: { phonetic, variant } }) =>
      phonetic === null ? [] : [{ phonetic, variant }],
  );
}
