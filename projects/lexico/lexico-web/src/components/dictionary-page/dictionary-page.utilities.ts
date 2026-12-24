import { createElement } from "react";
import * as z from "zod/mini";

import {
  ApiError,
  findUnknownSlug,
  readQuery,
  readResults,
  SEARCH_EITHER,
  toQueryInput,
} from "@codebase/presentation";

import {
  toLexemeForms,
  toLexemeResult,
} from "../lexeme-card/lexeme-card.utilities";

import { DefaultsLink } from "./components/defaults-link/defaults-link";
import {
  ADDED_SORTS,
  AHEAD_MAXIMUM_READS,
  AHEAD_TIME_LIMIT,
  DEFAULT_LAYOUT,
  DEFAULT_SELECTING,
  DEFAULT_SORT,
  getDictionaryCatalog,
  getDictionaryLemmas,
  getDictionaryLevel,
  getLexemeForms,
  LAYOUTS,
  NOUN,
  OPERATORS,
  SEARCH_WAYS,
  STRIPS,
} from "./dictionary-page.constants";

import type {
  DictionaryCatalogQuery,
  QueryInput,
} from "../../graphql/generated/operations";
import type {
  ApiAnswer,
  LexemeFormRow,
  LexemeResult,
  ResultNode,
} from "../lexeme-card/lexeme-card.types";
import type { ApiLemma, DictionaryRead } from "./dictionary-page.types";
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
export async function loadForms(id: string): Promise<LexemeFormRow[]> {
  const { lexeme } = unwrap(await getLexemeForms({ data: { id } }));

  if (lexeme === null) return [];

  return toLexemeForms(
    z.custom<Pick<ResultNode["lexeme"], "wordForms">>().parse(lexeme),
  );
}

/** The query bar's catalog, which the client asks for once. */
export async function readCatalog(
  queryClient: QueryClient,
): Promise<QueryCatalog> {
  const dictionaryCatalog = await queryClient.query({
    queryFn: async () => unwrap(await getDictionaryCatalog()).dictionaryCatalog,
    queryKey: ["dictionary-catalog"],
  });

  return toQueryCatalog(dictionaryCatalog);
}

/** The catalog, and on a server what the link opens, to be drawn. */
export async function readDictionary(
  queryClient: QueryClient,
  search: Record<string, unknown>,
): Promise<DictionaryRead> {
  const catalog = await readCatalog(queryClient);
  const value = validateDictionarySearch(search);

  // In the browser the strips show at once, and the page reads for itself.
  if (!import.meta.env.SSR || toUnknownError(catalog, value)) {
    return { catalog };
  }

  const shown = toShownQuery(value);
  const ahead = await readResults({
    depth: shown.grouping?.levels?.length ?? 0,
    maximumReads: AHEAD_MAXIMUM_READS,
    noun: NOUN,
    pageSizes: catalog.pageSizes,
    readLevel,
    readRows,
    timeLimit: AHEAD_TIME_LIMIT,
    value: shown,
  });

  return { ahead, catalog };
}

/** One page of the headings at a path. */
export async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { dictionaryLevel } = unwrap(
    await getDictionaryLevel({
      ...read,
      data: { query: toApiQuery(query, path) },
    }),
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
  const { dictionaryLemmas } = unwrap(
    await getDictionaryLemmas({
      ...read,
      data: { query: toApiQuery(query, path) },
    }),
  );
  return {
    rows: dictionaryLemmas.lemmas.map((lemma) =>
      toLemmaResult(lemma, findSearch(query).toLowerCase()),
    ),
    total: dictionaryLemmas.pageInfo.total,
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

/** A server function's data, its refusal thrown here, with its code. */
function unwrap<Result>(answer: ApiAnswer<Result>): Result {
  if ("data" in answer) return answer.data;

  throw new ApiError(answer.message, answer.code);
}
