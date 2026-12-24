import { createElement } from "react";
import * as z from "zod/mini";

import {
  ApiError,
  findUnknownSlug,
  readQuery,
  SEARCH_EITHER,
  toQueryInput,
} from "@codebase/presentation";

import {
  DictionaryCatalogDocument,
  DictionaryLemmasDocument,
  DictionaryLevelDocument,
  LexemeCardDocument,
} from "../../graphql/generated/operations";
import { READ_TIME_LIMIT } from "../lexeme-card/lexeme-card.constants";
import {
  readApi,
  toLexemeForms,
  toLexemeResult,
} from "../lexeme-card/lexeme-card.utilities";

import { DefaultsLink } from "./components/defaults-link/defaults-link";
import {
  ADDED_SORTS,
  CATALOG_TIME_LIMIT,
  DEFAULT_LAYOUT,
  DEFAULT_SELECTING,
  DEFAULT_SORT,
  LAYOUTS,
  OPERATORS,
  SEARCH_WAYS,
  STRIPS,
} from "./dictionary-page.constants";

import type {
  DictionaryCatalogQuery,
  DictionaryLemmasQuery,
  DictionaryLevelQuery,
  LexemeCardQuery,
  QueryInput,
} from "../../graphql/generated/operations";
import type {
  LexemeFormRow,
  LexemeResult,
  ResultNode,
} from "../lexeme-card/lexeme-card.types";
import type { ApiLemma, CatalogOptions } from "./dictionary-page.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryFailureDescription,
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** A slug the API does not know offers the way back to the defaults. */
export function describeFailure(
  error: Error,
): QueryFailureDescription | undefined {
  return error instanceof ApiError && error.code === "NOT_FOUND"
    ? { action: createElement(DefaultsLink), title: "Not found" }
    : undefined;
}

/** The text a query searches for, or none. */
export function findSearch({
  filtering,
}: Pick<QueryState, "filtering">): string {
  const rules = filtering?.rules.filter(({ negated }) => negated !== true);
  const rule =
    rules?.find(({ either }) => either === SEARCH_EITHER) ??
    rules?.find(({ operator }) => operator === "MATCHES");

  return rule?.values[0]?.trim() ?? "";
}

/** A lemma's inflected forms, read when its table is first opened. */
export async function loadForms(
  id: string,
  signal?: AbortSignal,
): Promise<LexemeFormRow[]> {
  const { lexeme } = await getLexemeForms(id, signal);

  if (lexeme === null) return [];

  return toLexemeForms(
    z.custom<Pick<ResultNode["lexeme"], "wordForms">>().parse(lexeme),
  );
}

/** The query bar's catalog, which the client asks for once. */
export async function readDictionary(
  queryClient: QueryClient,
): Promise<QueryCatalog> {
  return queryClient.query(toCatalogOptions());
}

/** One page of the headings at a path. */
export async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { dictionaryLevel } = await getDictionaryLevel(
    toApiQuery(query, path),
    read.signal,
  );

  return {
    headings: dictionaryLevel.headings,
    total: dictionaryLevel.pageInfo.total,
  };
}

/** One page of the lemmas at a path. */
export async function readRows(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<LexemeResult>> {
  const { dictionaryLemmas } = await getDictionaryLemmas(
    toApiQuery(query, path),
    read.signal,
  );

  return {
    rows: dictionaryLemmas.lemmas.map((lemma) =>
      toLemmaResult(lemma, findSearch(query).toLowerCase()),
    ),
    total: dictionaryLemmas.pageInfo.total,
  };
}

/** The query options of the query bar's catalog. */
export function toCatalogOptions(): CatalogOptions {
  return {
    queryFn: async ({ signal }) => {
      const { dictionaryCatalog } = await getDictionaryCatalog(signal);

      return dictionaryCatalog;
    },
    queryKey: ["dictionary-catalog"],
    select: toQueryCatalog,
  };
}

/** A lemma as a card shows it, mapped as a search result is. */
export function toLemmaResult(lemma: ApiLemma, search: string): LexemeResult {
  const { frequency, match } = lemma;
  const { match: matched, ...result } = toLexemeResult(
    toResultNode(lemma),
    search,
  );

  return {
    ...result,
    ...(frequency === null ? {} : { frequency }),
    ...(match === null || matched === undefined ? {} : { match: matched }),
  };
}

/** The query bar's catalog from the API's, whose options need no loading. */
export function toQueryCatalog(
  catalog: DictionaryCatalogQuery["dictionaryCatalog"],
): QueryCatalog {
  return {
    attributes: catalog.attributes.map((attribute) => toAttribute(attribute)),
    defaultSort: DEFAULT_SORT,
    displays: [],
    layouts: LAYOUTS,
    limits: catalog.limits,
    search: SEARCH_WAYS,
    sorts: catalog.sorts.flatMap(({ name, note, slug }) =>
      ADDED_SORTS.has(slug) ? [] : [{ name, note: note ?? undefined, slug }],
    ),
    views: [],
  };
}

/** The query of a search, as the search box writes it. */
export function toSearchQuery(text: string): QueryState {
  const values = [text.trim()];

  return validateDictionarySearch(
    values[0] === ""
      ? {}
      : {
          filtering: {
            rules: SEARCH_WAYS.map((way) => ({
              ...way,
              either: SEARCH_EITHER,
              values,
            })),
          },
        },
  );
}

/** The query the page shows and reads, its defaults filled in. */
export function toShownQuery(
  value: QueryState,
): QueryState & { selecting: NonNullable<QueryState["selecting"]> } {
  return { ...value, selecting: value.selecting ?? DEFAULT_SELECTING };
}

/** A slug the query names that the catalog lacks, as the API's error. */
export function toUnknownError(
  catalog: QueryCatalog,
  value: QueryState,
): ApiError | undefined {
  const unknown = findUnknownSlug(catalog, value);

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}

/** The query a link's search holds. */
export function validateDictionarySearch(
  search: Record<string, unknown>,
): QueryState {
  return readQuery(search, {
    layout: DEFAULT_LAYOUT,
    layouts: LAYOUTS.map(({ slug }) => slug),
  });
}

// 🔏 Private Functions

/** Reads the dictionary's catalog. */
async function getDictionaryCatalog(
  signal: AbortSignal,
): Promise<DictionaryCatalogQuery> {
  return readApi(
    DictionaryCatalogDocument,
    {},
    { signal, timeLimit: CATALOG_TIME_LIMIT },
  );
}

/** Reads one page of lemmas. */
async function getDictionaryLemmas(
  query: QueryInput,
  signal: AbortSignal | undefined,
): Promise<DictionaryLemmasQuery> {
  return readApi(
    DictionaryLemmasDocument,
    { query },
    { signal, timeLimit: READ_TIME_LIMIT },
  );
}

/** Reads one page of headings. */
async function getDictionaryLevel(
  query: QueryInput,
  signal: AbortSignal | undefined,
): Promise<DictionaryLevelQuery> {
  return readApi(
    DictionaryLevelDocument,
    { query },
    { signal, timeLimit: READ_TIME_LIMIT },
  );
}

/** Reads a lexeme's forms, which pages of lemmas leave out. */
async function getLexemeForms(
  id: string,
  signal: AbortSignal | undefined,
): Promise<LexemeCardQuery> {
  return readApi(
    LexemeCardDocument,
    { id },
    { signal, timeLimit: READ_TIME_LIMIT },
  );
}

/** The API's query for one heading's page. */
function toApiQuery(state: QueryState, path: readonly string[]): QueryInput {
  const { selecting, ...query } = toQueryInput(state);

  return z.custom<QueryInput>().parse({
    ...query,
    // A page's forms are many and slow; `loadForms` reads those opened.
    ...(selecting && {
      selecting: {
        attributes: selecting.attributes.filter(
          (attribute) => attribute !== "inflected-forms",
        ),
      },
    }),
    ...(path.length === 0 ? {} : { path }),
  });
}

/** One of the API's attributes, as the strips read it. */
function toAttribute({
  isDiscrete,
  name,
  note,
  operators,
  options,
  slug,
  strips,
}: DictionaryCatalogQuery["dictionaryCatalog"]["attributes"][number]): QueryAttribute {
  return {
    name,
    note,
    slug,
    strips: strips.map((strip) => STRIPS[strip]),
    ...(isDiscrete
      ? {
          discrete: {
            options: options.map((option) => ({
              name: option.name,
              note: option.note ?? undefined,
              slug: option.slug,
            })),
          },
        }
      : {}),
    ...(!isDiscrete && operators.length > 0
      ? {
          continuous: {
            kind: "text",
            operators: operators.map((operator) => OPERATORS[operator]),
          },
        }
      : {}),
    ...(strips.map((strip) => STRIPS[strip]).includes("select")
      ? { select: {} }
      : {}),
  };
}

/** A lemma as the search's mapping takes a result. */
function toResultNode(lemma: ApiLemma): ResultNode {
  const { match, pronunciation } = lemma;

  return {
    distance: match?.distance ?? null,
    enclitic: match?.enclitic ?? null,
    lexeme: z.custom<ResultNode["lexeme"]>().parse({
      ...lemma,
      pronunciations: pronunciation,
      wordForms: null,
    }),
    source: match?.source ?? "",
  };
}
