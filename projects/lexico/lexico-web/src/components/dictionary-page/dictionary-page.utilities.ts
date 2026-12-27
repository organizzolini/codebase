import { createElement } from "react";
import * as z from "zod/mini";

import {
  ApiError,
  expandLevels,
  findUnknownSlug,
  nameOf,
  readQuery,
  SEARCH_EITHER,
  toQueryInput,
} from "@codebase/presentation";

import {
  AttributesDocument,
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
  CATALOG_TIME_LIMIT,
  DEFAULT_LAYOUT,
  LAYOUTS,
  OPERATORS,
  SORTS,
  VALUE_TYPES,
} from "./dictionary-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  LexemeFormRow,
  LexemeResult,
  ResultNode,
} from "../lexeme-card/lexeme-card.types";
import type {
  ApiAttributes,
  ApiLemma,
  CatalogOptions,
  DictionaryCatalog,
} from "./dictionary-page.types";
import type {
  QueryCatalog,
  QueryFailureDescription,
  QueryLevelAnswer,
  QueryRowsAnswer,
  QuerySearchWay,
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
export function findSearch(
  { search }: Pick<DictionaryCatalog, "search">,
  { filtering }: Pick<QueryState, "filtering">,
): string {
  // A pick in a part's "or" shares the search's `either`, but is no text.
  const texts = new Set(search.map(({ field }) => field));
  const rules = filtering?.rules.filter(
    ({ field, negated }) => negated !== true && texts.has(field),
  );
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
  const { lexeme } = await readApi(
    LexemeCardDocument,
    { id },
    { signal, timeLimit: READ_TIME_LIMIT },
  );

  if (lexeme === null) return [];

  return toLexemeForms(
    z.custom<Pick<ResultNode["lexeme"], "wordForms">>().parse(lexeme),
  );
}

/** The query bar's catalog, which the client asks for once. */
export async function readCatalog(
  queryClient: QueryClient,
): Promise<DictionaryCatalog> {
  return queryClient.query(toCatalogOptions());
}

/** One page of the headings at a path. */
export async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { dictionaryLevel } = await readApi(
    DictionaryLevelDocument,
    { query: toApiQuery(query, path) },
    { signal: read.signal, timeLimit: READ_TIME_LIMIT },
  );

  return {
    headings: dictionaryLevel.headings,
    total: dictionaryLevel.pageInfo.total,
  };
}

/** The query options of the query bar's catalog. */
export function toCatalogOptions(): CatalogOptions {
  return {
    queryFn: async ({ signal }) => {
      const { attributes } = await readApi(
        AttributesDocument,
        {},
        { signal, timeLimit: CATALOG_TIME_LIMIT },
      );

      return attributes;
    },
    queryKey: ["dictionary-attributes"],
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

/** The query bar's catalog: the API's attributes as they are. */
export function toQueryCatalog(api: ApiAttributes): DictionaryCatalog {
  const attributes: DictionaryCatalog["attributes"][number][] = [];
  const search: QuerySearchWay[] = [];
  const selected: string[] = [];
  let defaultSort: QueryCatalog["defaultSort"];

  for (const row of api.attributes) {
    const { isSelectingDefault, isSortingDefault, slug, valueType } = row;
    const operator = row.searchOperator && OPERATORS[row.searchOperator];

    attributes.push({
      ...row,
      valueType: valueType && VALUE_TYPES[valueType],
    });
    if (operator) search.push({ field: slug, operator });
    if (isSelectingDefault) selected.push(slug);
    if (isSortingDefault) defaultSort = { field: slug, order: "ASCENDING" };
  }

  return {
    attributes,
    defaultSelecting: { attributes: selected },
    defaultSort,
    displays: [],
    layouts: LAYOUTS,
    limits: api.limits,
    search,
    sorts: SORTS,
    views: [],
  };
}

/** The table's columns after the carets', and the levels of headings. */
export function toResultsShape(
  { attributes }: DictionaryCatalog,
  { grouping, selecting }: ReturnType<typeof toShownQuery>,
): {
  depth: number;
  headers: { name: string; slug: string }[];
} {
  return {
    // A root in Group stands for its attributes, each a level of its own.
    depth: expandLevels(attributes, grouping?.levels ?? []).length,
    headers: [
      { name: "Lemma", slug: "lemma" },
      ...selecting.attributes.map((slug) => ({
        name: nameOf(attributes, slug),
        slug,
      })),
    ],
  };
}

/** Reads one page of the lemmas at a path, marking what the query searches. */
export function toRowsReader(
  catalog: Pick<DictionaryCatalog, "search">,
): (
  query: QueryState,
  path: readonly string[],
  read?: Readonly<{ signal?: AbortSignal }>,
) => Promise<QueryRowsAnswer<LexemeResult>> {
  return async (query, path, read = {}) => {
    const { dictionaryLemmas } = await readApi(
      DictionaryLemmasDocument,
      { query: toApiQuery(query, path) },
      { signal: read.signal, timeLimit: READ_TIME_LIMIT },
    );
    const search = findSearch(catalog, query).toLowerCase();

    return {
      rows: dictionaryLemmas.lemmas.map((lemma) =>
        toLemmaResult(lemma, search),
      ),
      total: dictionaryLemmas.pageInfo.total,
    };
  };
}

/** The query of a search, as the search box writes it. */
export function toSearchQuery(
  { search }: DictionaryCatalog,
  text: string,
): QueryState {
  const values = [text.trim()];

  return validateDictionarySearch(
    values[0] === ""
      ? {}
      : {
          filtering: {
            rules: search.map((way) => ({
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
  { defaultSelecting }: DictionaryCatalog,
  value: QueryState,
): QueryState & { selecting: NonNullable<QueryState["selecting"]> } {
  return { ...value, selecting: value.selecting ?? defaultSelecting };
}

/** A slug the query names that the catalog lacks, as the API's error. */
export function toUnknownError(
  catalog: DictionaryCatalog,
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
