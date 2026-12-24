import { print } from "graphql";
import * as z from "zod/mini";

import {
  ApiError,
  createApiReader,
  isPassingFailure,
} from "@codebase/presentation";

import {
  SearchEnglishDocument,
  SearchLatinDocument,
} from "../../graphql/generated/operations";
import { matchForms } from "../lexeme-card/lexeme-card.utilities";

import {
  connectionSchema,
  DEFAULT_LEXICO_API_URL,
  MATCH_KINDS,
  SEARCH_PAGE_SIZE,
} from "./search-api.constants";

import type {
  LexemeFormRow,
  LexemeInflection,
  LexemeMatchInfo,
  LexemeResult,
} from "../lexeme-card/lexeme-card.types";
import type { ApiAnswer, ApiResponse, ResultNode } from "./search-page.types";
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
 * Searches Latin and English at once, since a query is not labeled with its language, and merges both results, best match first.
 */
export async function searchDictionary(query: string): Promise<LexemeResult[]> {
  const trimmed = query.trim();

  if (trimmed === "") {
    return [];
  }

  const [latin, english] = await Promise.all([
    searchLatin(trimmed),
    searchEnglish(trimmed),
  ]);
  const seen = new Set<string>();
  const merged = [...latin, ...english];
  merged.sort(byScoreDescending);
  const best = merged.filter((node) => {
    if (seen.has(node.lexeme.id)) return false;
    seen.add(node.lexeme.id);
    return true;
  });

  return best.map((node) => toLexemeResult(node, trimmed.toLowerCase()));
}

/**
 * Searches English through the lexico API and returns the results it matched.
 */
export async function searchEnglish(query: string): Promise<ResultNode[]> {
  const data = await queryApi(SearchEnglishDocument, {
    first: SEARCH_PAGE_SIZE,
    query,
  });
  const connection = z
    .optional(connectionSchema)
    .parse(z.record(z.string(), z.unknown()).parse(data)["searchEnglish"]);

  return searchLanguage(connection);
}

/**
 * Searches Latin through the lexico API and returns the results it matched.
 */
export async function searchLatin(query: string): Promise<ResultNode[]> {
  const data = await queryApi(SearchLatinDocument, {
    first: SEARCH_PAGE_SIZE,
    query,
  });
  const connection = z
    .optional(connectionSchema)
    .parse(z.record(z.string(), z.unknown()).parse(data)["searchLatin"]);

  return searchLanguage(connection);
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
 * One lexeme's inflection as UI copy expects it, without GraphQL typename.
 */
export function toLexemeInflection(
  inflection: LexemeInflection | null,
): LexemeInflection | null {
  if (inflection === null) {
    return inflection;
  }
  return inflection;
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
    inflection: toLexemeInflection(lexeme.inflection),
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
 * Orders nodes best score first; the sort is stable, so ties keep their order.
 */
function byScoreDescending(a: ResultNode, b: ResultNode): number {
  return b.score - a.score;
}

/**
 * Searches Latin or English through the lexico API, which exposes each as its
 * own query, and returns the results it matched.
 */
function searchLanguage(
  connection:
    | null
    | undefined
    | {
        edges: {
          node: ResultNode;
        }[];
      },
): ResultNode[] {
  if (connection === null || connection === undefined) {
    return [];
  }

  const nodes = connection.edges.map((edge) => edge.node);

  nodes.sort(byScoreDescending);

  return nodes;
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
