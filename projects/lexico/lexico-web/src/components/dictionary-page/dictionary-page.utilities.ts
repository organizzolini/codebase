import { readQuery, SEARCH_EITHER } from "@codebase/presentation";

import { AttributesDocument } from "../../graphql/generated/operations";
import { readApi } from "../lexeme-card/lexeme-card.utilities";

import {
  CATALOG_TIME_LIMIT,
  DEFAULT_LAYOUT,
  LAYOUTS,
  OPERATORS,
  SORTS,
  VALUE_TYPES,
} from "./dictionary-page.constants";

import type {
  ApiAttributes,
  CatalogOptions,
  DictionaryCatalog,
} from "./dictionary-page.types";
import type {
  QueryCatalog,
  QuerySearchWay,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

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

/** The query bar's catalog, which the client asks for once. */
export async function readCatalog(
  queryClient: QueryClient,
): Promise<DictionaryCatalog> {
  return queryClient.query(toCatalogOptions());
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
