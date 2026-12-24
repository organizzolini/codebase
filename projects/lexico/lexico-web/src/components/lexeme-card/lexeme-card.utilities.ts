import { print } from "graphql";
import * as z from "zod/mini";

import {
  ApiError,
  createApiReader,
  isPassingFailure,
} from "@codebase/presentation";

import {
  DEFAULT_LEXICO_API_URL,
  MATCH_KINDS,
  READING_FIELDS,
} from "./lexeme-card.constants";

import type { MatchedForm } from "./components/lexeme-matched-forms/lexeme-matched-forms.types";
import type {
  ApiAnswer,
  ApiResponse,
  LexemeFormRow,
  LexemeMatchInfo,
  LexemePart,
  LexemeResult,
  ResultNode,
} from "./lexeme-card.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/**
 * Reads the lexico API within a time limit, returning a failure as words: only a message crosses a server function.
 */
export async function answerApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  timeLimit: number,
): Promise<ApiAnswer<TResult>> {
  try {
    const signal = AbortSignal.timeout(timeLimit);
    const readApi = createApiReader({ url: toApiUrl() });

    return { data: await readApi(document, variables, { signal }) };
  } catch (error) {
    const isPassing = isPassingFailure(error);
    // A refusal has a code; a crash or an unreadable answer is not one.
    if (!isPassing && error instanceof ApiError && error.code !== undefined) {
      return { code: error.code, message: error.message };
    }

    // Logged here alone: it may name a host, a port or a stack.
    console.error(error);
    const isLate = error instanceof Error && error.name === "TimeoutError";
    const problem = isLate ? "took too long to answer" : "could not answer";

    return {
      // The one code the query client reads again for; a late answer has none.
      code: isPassing ? "INTERNAL_SERVER_ERROR" : undefined,
      message: `The dictionary ${problem}. Try again in a moment.`,
    };
  }
}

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

/**
 * Says how a search matched a lexeme, from the API's tier. Prefix matches count extra letters; fuzzy matches carry edit distance.
 */
export function describeMatch(match: {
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

/**
 * Runs one GraphQL query against the lexico API and returns its data.
 */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
): Promise<TResult> {
  const response = await fetch(toApiUrl(), {
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = (await response.json()) as ApiResponse;

  if (body.errors?.[0] !== undefined) {
    const [{ extensions, message }] = body.errors;

    throw new ApiError(message, extensions?.code);
  }

  return z.custom<TResult>().parse(body.data);
}

/**
 * A lexeme's forms with the grammar of each beside its kind.
 */
export function toLexemeForms(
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
export function toLexemeResult(node: ResultNode, query: string): LexemeResult {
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

// 🔏 Private Functions

/**
 * Lowercases a word and drops its macrons and other accents.
 */
function normalize(word: string): string {
  return word.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase();
}

/** Where the lexico API serves GraphQL, as the environment names it. */
function toApiUrl(): string {
  return process.env["LEXICO_API_URL"] ?? DEFAULT_LEXICO_API_URL;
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
