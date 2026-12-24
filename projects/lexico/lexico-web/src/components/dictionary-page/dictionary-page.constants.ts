import { createServerFn as createServerFunction } from "@tanstack/react-start";
import * as z from "zod/mini";

import {
  ConditionOperator,
  DictionaryCatalogDocument,
  DictionaryLemmasDocument,
  DictionaryLevelDocument,
  LexemeCardDocument,
  QueryStrip,
} from "../../graphql/generated/operations";
import { answerApi } from "../lexeme-card/lexeme-card.utilities";

import type { QueryInput } from "../../graphql/generated/operations";
import type { LexemePart } from "../lexeme-card/lexeme-card.types";
import type {
  QueryAttribute,
  QueryCatalogOption,
  QueryOperator,
  QuerySearchWay,
} from "@codebase/presentation";

// 🔐 Private Constants

/** Validates a page's query; the API checks what it holds. */
const inputSchema = z.object({ query: z.custom<QueryInput>() });

// 🔑 Public Constants

// An ordinary first page takes well under both of these bounds, which keep
// one link from holding its answer or starting reads without end.
/** The most reads a server makes ahead of a page. */
export const AHEAD_MAXIMUM_READS = 20;

/** Milliseconds a server reads ahead before answering. */
export const AHEAD_TIME_LIMIT = 1000;

/** Milliseconds the catalog is waited for: the page needs it. */
export const CATALOG_TIME_LIMIT = 10_000;

/** Milliseconds any other read is waited for: the API's longest wait. */
export const READ_TIME_LIMIT = 30_000;

/** What the page lists, which its reads' keys start with. */
export const NOUN = "lemmas";

/** Sorts the strips add themselves, from the attributes and a search. */
export const ADDED_SORTS: ReadonlySet<string> = new Set([
  "frequency",
  "relevance",
]);

/** What a query that names no selection selects. */
export const DEFAULT_SELECTING = {
  attributes: ["principal-parts", "translations", "inflection"],
};

/** The layout of a link that names none, which the link leaves out. */
export const DEFAULT_LAYOUT = "table";

/** How the API orders lemmas when a query names no sort. */
export const DEFAULT_SORT = {
  field: "alphabetical",
  order: "ASCENDING",
} as const;

/** The layouts the results can be drawn in, the default first. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "Table", slug: "table" },
  { name: "List", slug: "list" },
];

/** The attributes that are parts of a lexeme card. */
export const LEXEME_PARTS: readonly LexemePart[] = [
  "etymology",
  "frequency",
  "inflected-forms",
  "inflection",
  "principal-parts",
  "pronunciation",
  "translations",
];

/** The API's operators, as the query bar names them. */
export const OPERATORS: Readonly<Record<ConditionOperator, QueryOperator>> = {
  [ConditionOperator.Between]: "BETWEEN",
  [ConditionOperator.Contains]: "CONTAINS",
  [ConditionOperator.Is]: "IS",
  [ConditionOperator.Matches]: "MATCHES",
  [ConditionOperator.Means]: "MEANS",
  [ConditionOperator.SimilarTo]: "SIMILAR_TO",
  [ConditionOperator.StartsWith]: "STARTS_WITH",
};

/** Every way the search box looks for a text. */
export const SEARCH_WAYS: readonly QuerySearchWay[] = [
  { field: "lemma", operator: "STARTS_WITH" },
  { field: "forms", operator: "IS" },
  { field: "translation", operator: "CONTAINS" },
  { field: "text", operator: "SIMILAR_TO" },
];

/** The API's strips, as the query bar names them. */
export const STRIPS: Readonly<
  Record<QueryStrip, QueryAttribute["strips"][number]>
> = {
  [QueryStrip.Filter]: "filter",
  [QueryStrip.Group]: "group",
  [QueryStrip.Select]: "select",
  [QueryStrip.Sort]: "sort",
};

/** Reads the dictionary's catalog. */
export const getDictionaryCatalog = createServerFunction({
  method: "GET",
}).handler(async () =>
  answerApi(DictionaryCatalogDocument, {}, CATALOG_TIME_LIMIT),
);

/** Reads one page of lemmas; posted, since a query may be long. */
export const getDictionaryLemmas = createServerFunction({ method: "POST" })
  .validator(inputSchema)
  .handler(async ({ data }) =>
    answerApi(DictionaryLemmasDocument, data, READ_TIME_LIMIT),
  );

/** Reads one page of headings; posted, since a query may be long. */
export const getDictionaryLevel = createServerFunction({ method: "POST" })
  .validator(inputSchema)
  .handler(async ({ data }) =>
    answerApi(DictionaryLevelDocument, data, READ_TIME_LIMIT),
  );

/** Reads a lexeme's forms, which pages of lemmas leave out. */
export const getLexemeForms = createServerFunction({ method: "GET" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) =>
    answerApi(LexemeCardDocument, data, READ_TIME_LIMIT),
  );
