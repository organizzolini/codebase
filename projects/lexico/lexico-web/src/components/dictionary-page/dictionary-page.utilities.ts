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
  AttributesDocument,
  AttributeValueType,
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
  OTHER_OPTION,
  SORTS,
  STRIPS,
} from "./dictionary-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  LexemeFormRow,
  LexemeResult,
  ResultNode,
} from "../lexeme-card/lexeme-card.types";
import type {
  ApiAttribute,
  ApiAttributes,
  ApiLemma,
  CatalogOptions,
  DictionaryCatalog,
} from "./dictionary-page.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryCatalogOption,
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

/** One page of the lemmas at a path. */
export async function readRows(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<LexemeResult>> {
  const { dictionaryLemmas } = await readApi(
    DictionaryLemmasDocument,
    { query: toApiQuery(query, path) },
    { signal: read.signal, timeLimit: READ_TIME_LIMIT },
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

/** The query bar's catalog from the API's, whose options need no loading. */
export function toQueryCatalog(api: ApiAttributes): DictionaryCatalog {
  const search: QuerySearchWay[] = [];
  const selected: string[] = [];
  let defaultSort: QueryCatalog["defaultSort"];

  for (const row of api.attributes) {
    const operator = row.searchOperator && OPERATORS[row.searchOperator];

    if (operator) search.push({ field: row.slug, operator });
    if (row.isSelectingDefault) selected.push(row.slug);
    if (row.isSortingDefault) {
      defaultSort = { field: row.slug, order: "ASCENDING" };
    }
  }

  return {
    attributes: toAttributes(api.attributes),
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

/** The query of a search, as the search box writes it. */
export function toSearchQuery(
  { search = [] }: QueryCatalog,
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

/** An attribute as the strips read it, listed under its root. */
function toAttribute(
  { name, note, operators, slug, strips, valueType }: ApiAttribute,
  category: string | undefined,
  options: readonly QueryCatalogOption[],
): QueryAttribute {
  const drawn = operators.flatMap((operator) => OPERATORS[operator] ?? []);
  const offered = strips.map((strip) => STRIPS[strip]);
  const isDiscrete = valueType === AttributeValueType.Category;

  return {
    category,
    name,
    note,
    slug,
    strips: offered,
    ...(isDiscrete
      ? { discrete: { options: [...options, OTHER_OPTION] } }
      : {}),
    ...(!isDiscrete && drawn.length > 0
      ? { continuous: { kind: "text", operators: drawn } }
      : {}),
    ...(offered.includes("select") ? { select: {} } : {}),
  };
}

/**
 * The API's attributes, in its order, each with its values as options. A root
 * only names a category.
 */
function toAttributes(rows: readonly ApiAttribute[]): QueryAttribute[] {
  const names = new Map(rows.map(({ name, slug }) => [slug, name]));

  // Only an attribute holds a kind of value: a root and a value hold none.
  return rows.flatMap((row) =>
    row.valueType === null
      ? []
      : [
          toAttribute(
            row,
            names.get(row.parents?.[0]?.slug ?? ""),
            toOptions(row.slug, rows),
          ),
        ],
  );
}

/** An attribute's values, in its own order. */
function toOptions(
  attribute: string,
  rows: readonly ApiAttribute[],
): QueryCatalogOption[] {
  const listed: [number, QueryCatalogOption][] = [];

  for (const { name, note, parents, slug } of rows) {
    for (const parent of parents ?? []) {
      if (parent.slug !== attribute) continue;

      listed.push([
        parent.order,
        { name, note: note === "" ? undefined : note, slug },
      ]);
    }
  }

  listed.sort(([a], [b]) => a - b);

  return listed.map(([, option]) => option);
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
