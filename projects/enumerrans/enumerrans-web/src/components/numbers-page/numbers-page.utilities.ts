import { print } from "graphql";
import { z } from "zod";

import { toQueryInput } from "@codebase/presentation";

import {
  LevelDocument,
  LimitsDocument,
} from "../../graphql/generated/operations";

import { fitOpen } from "./hooks/use-open-paths/use-open-paths.utilities";
import {
  ApiError,
  COUNT_SORT,
  DECIMAL_PLACES,
  DEFAULT_ENUMERRANS_API_URL,
  DEFAULT_SELECTING,
  DEFAULT_SORT,
  FILTER_PAGE_SIZE,
  LAYOUTS,
  MAX_FILTER_PAGES,
  responseSchema,
  searchSchema,
  SORTS,
  VALUE_SORT,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  ApiCatalog,
  NumbersCatalog,
  NumbersState,
  QueryDefaults,
} from "./numbers-page.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryInputShape,
} from "@codebase/presentation";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/**
 * The first slug the query names that the catalog lacks, as the API's
 * error, so that no read is made for it.
 */
export function findUnknownSlug(
  catalog: NumbersCatalog,
  value: NumbersState,
): ApiError | undefined {
  for (const { kind, known, slugs } of listNamedSlugs(catalog, value)) {
    const unknown = slugs.find(
      (slug) => !known.some((option) => option.slug === slug),
    );

    if (unknown !== undefined) {
      return new ApiError(`No ${kind} is named ${unknown}.`, "NOT_FOUND");
    }
  }

  return undefined;
}

/** A value as text, a decimal rounded, or a dash when it is not known. */
export function formatValue(value: null | number | undefined): string {
  return value === null || value === undefined
    ? "—"
    : String(Number(value.toFixed(DECIMAL_PLACES)));
}

/** A card's fields, in the selection's order when there is one. */
export function orderFields<TField extends { slug: string }>(
  fields: readonly TField[],
  slugs: readonly string[] | undefined,
): readonly TField[] {
  return slugs === undefined
    ? fields
    : fields.toSorted(
        (left, right) => slugs.indexOf(left.slug) - slugs.indexOf(right.slug),
      );
}

/**
 * Posts a typed document to the API, returning its data or throwing the first
 * error it answers with.
 */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
): Promise<TResult> {
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_ENUMERRANS_API_URL)
    .parse(environment["VITE_ENUMERRANS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new ApiError(body.errors[0].message, body.errors[0].extensions?.code);
  }

  const result = z
    .custom<TResult>((data) => typeof data === "object" && data !== null)
    .safeParse(body.data);

  if (!result.success) {
    throw new ApiError("The API answered without data.", undefined);
  }

  return result.data;
}

/**
 * Every filter of a group, read a page at a time from the API's level of that
 * group until the total is reached.
 */
export async function readGroupFilters(
  group: string,
): Promise<QueryCatalogOption[]> {
  const filters: QueryCatalogOption[] = [];
  let page = 1;
  let total: number;

  do {
    const { level } = await queryApi(LevelDocument, {
      query: {
        grouping: { levels: [group] },
        pagination: { page, size: FILTER_PAGE_SIZE },
      },
    });

    filters.push(
      ...level.headings.map((heading) => ({
        name: heading.name,
        note: heading.note ?? undefined,
        slug: toFilterSlug(group, heading.filter),
      })),
    );
    total = level.pageInfo.total;
    page += 1;
  } while (filters.length < total && page <= MAX_FILTER_PAGES);

  if (filters.length < total) {
    throw new Error(`The group ${group} holds more filters than can be read.`);
  }

  return filters;
}

/** The most the API takes in one query, or none it can tell of. */
export async function readLimits(): Promise<QueryCatalog["limits"]> {
  try {
    const { catalog } = await queryApi(LimitsDocument, {});

    return catalog.limits;
  } catch {
    // An API that lists no limits still serves the page, uncapped.
    return undefined;
  }
}

/**
 * The API's query for one heading's page: the state without its layout, display
 * and metrics, and the heading's path.
 */
export function toApiQuery(
  state: NumbersState,
  path: readonly string[],
): QueryInput {
  const { grouping, selecting, ...rest } = state;

  // Typed without its grouping, the empty one holding its place in the variables.
  const input: Omit<QueryInputShape, "grouping"> = toQueryInput({
    ...rest,
    ...(grouping && { grouping: { levels: [] } }),
  });

  return {
    ...input,
    ...(grouping && {
      grouping: {
        ...(grouping.filters && { filters: [...grouping.filters] }),
        levels: [...grouping.levels],
      },
    }),
    ...(selecting && {
      selecting: {
        fields: [...selecting.fields],
        tags: [...selecting.tags],
      },
    }),
    ...(path.length === 0 ? {} : { path: [...path] }),
  };
}

/** Dims rows that await the next page. */
export function toBusyClassName(isBusy: boolean, className = ""): string {
  return isBusy ? `${className} opacity-50`.trim() : className;
}

/** A changed query less the defaults drawn with it; a view's removed sort becomes no levels. */
export function toChosen(
  next: NumbersState,
  previous: NumbersState,
  defaults: Pick<QueryDefaults, "selecting" | "sorting">,
): NumbersState {
  const { selecting, sorting: _sorting, ...chosen } = next;
  const sorting = toChosenSorting(next, previous, defaults.sorting);

  return {
    ...chosen,
    ...(selecting === defaults.selecting ? {} : { selecting }),
    ...(sorting && { sorting }),
  };
}

/** How many columns a table of this selection has, beside its carets'. */
export function toColumnCount(selecting: NumbersState["selecting"]): number {
  const { fields = [], tags = [] } = selecting ?? {};

  return 1 + fields.length + (tags.length > 0 ? 1 : 0);
}

/** What was thrown, as an Error. */
export function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}

/**
 * The slug of a filter from its `group/slug` reference, throwing for a
 * reference that is not one of the group.
 */
export function toFilterSlug(group: string, reference: string): string {
  const separator = reference.indexOf("/");

  if (separator < 1 || reference.slice(0, separator) !== group) {
    throw new Error(`The filter ${reference} is not one of ${group}.`);
  }

  return reference.slice(separator + 1);
}

/** The levels headings nest by: the query's own, else its view's, as the API resolves them. */
export function toGroupingLevels(
  catalog: NumbersCatalog,
  value: NumbersState,
): readonly string[] {
  return (
    value.grouping?.levels ??
    catalog.views.find((view) => view.slug === value.viewing?.view)?.grouping ??
    []
  );
}

/** A group's name in the catalog, or its slug when it is not there. */
export function toGroupName(catalog: QueryCatalog, slug: string): string {
  return catalog.groups.find((group) => group.slug === slug)?.name ?? slug;
}

/** The indent of a table row's first cell at a depth. */
export function toIndent(depth: number): { paddingInlineStart: string } {
  return { paddingInlineStart: `${0.5 + depth * 1.5}rem` };
}

/** What ends a level: its own pager, a status in place of rows, or neither. */
export function toLevelEnd(level: {
  error: Error | undefined;
  page: number;
  path: readonly string[];
  size: number;
  total: number | undefined;
}): { hasStatus: boolean; isPaged: boolean; skipped: number } {
  const { error, page, path, size, total = 0 } = level;
  // Rows on the pages before; a page past the last holds none of its own.
  const skipped = (page - 1) * size;

  return {
    // Nothing to say once the level holds rows.
    hasStatus: error !== undefined || total <= skipped,
    // The query bar pages the top level. Past the first page, the pager is the
    // way back, however few rows there are.
    isPaged:
      path.length > 0 &&
      level.total !== undefined &&
      (total > size || page > 1),
    skipped,
  };
}

/** The query bar's catalog: every field a range, and no way to display yet. */
export function toQueryCatalog(catalog: ApiCatalog): NumbersCatalog {
  const orders = [VALUE_SORT];

  for (const { slug } of catalog.fields) orders.push(slug);

  return {
    defaultSort: DEFAULT_SORT,
    displays: [],
    // The API orders numbers by one column, so these replace each other.
    exclusiveSorts: [orders],
    fields: catalog.fields.map((field) => ({
      ...toOption(field),
      numeric: true,
    })),
    groups: catalog.groups.map((group) => toOption(group)),
    layouts: LAYOUTS,
    metrics: catalog.metrics.map((metric) => toOption(metric)),
    sorts: SORTS,
    tags: catalog.tags.map((tag) => toOption(tag)),
    views: catalog.views.map((view) => ({
      ...toOption(view),
      grouping: view.grouping,
      selecting: view.selecting,
      sorting: view.sorting ? { levels: view.sorting } : undefined,
    })),
  };
}

/** The levels and selection a query takes, its view's before the defaults. */
export function toQueryDefaults(
  catalog: NumbersCatalog,
  value: NumbersState,
): QueryDefaults {
  const view = catalog.views.find(({ slug }) => slug === value.viewing?.view);

  return {
    depth: toGroupingLevels(catalog, value).length,
    selecting: view?.selecting ?? DEFAULT_SELECTING,
    sorting: view?.sorting,
  };
}

/**
 * Reads the query out of a link's search, mending what is invalid or too long.
 */
export function validateNumbersSearch(
  search: Record<string, unknown>,
): NumbersState {
  const state = fitOpen(searchSchema.parse(search));

  return state.sorting === undefined
    ? state
    : { ...state, sorting: { levels: latestSortLevels(state.sorting.levels) } };
}

// 🔏 Private Functions

/** The sort levels the API takes: only the latest chosen count level and field level. */
function latestSortLevels<TLevel extends { field: string }>(
  levels: readonly TLevel[],
): TLevel[] {
  const lastCount = levels.findLastIndex(({ field }) => field === COUNT_SORT);
  const lastField = levels.findLastIndex(({ field }) => field !== COUNT_SORT);

  return levels.filter(
    (_level, index) => index === lastCount || index === lastField,
  );
}

/** The fields and groups the filter rules name. */
function listFilterSlugs(value: NumbersState): {
  grouped: string[];
  ranged: string[];
} {
  const grouped: string[] = [];
  const ranged: string[] = [];

  for (const rule of value.filtering?.rules ?? []) {
    if ("field" in rule) ranged.push(rule.field);
    else grouped.push(rule.group);
  }

  return { grouped, ranged };
}

/** The groups a grouping's levels and chosen headings name. */
function listGroupingSlugs({
  filters = [],
  levels = [],
}:
  | NonNullable<NumbersState["grouping"]>
  | { filters?: never; levels?: never }): string[] {
  const slugs = [...levels];

  for (const reference of filters) {
    slugs.push(reference.slice(0, reference.indexOf("/")));
  }

  return slugs;
}

/** Every slug the query names, by the kind of catalog option it must be. */
function listNamedSlugs(
  catalog: NumbersCatalog,
  value: NumbersState,
): {
  kind: string;
  known: readonly QueryCatalogOption[];
  slugs: readonly string[];
}[] {
  const { grouped, ranged } = listFilterSlugs(value);
  const selected: NonNullable<NumbersState["selecting"]> = value.selecting ?? {
    fields: [],
    tags: [],
  };
  const sorted = (value.sorting?.levels ?? []).map(({ field }) => field);

  return [
    {
      kind: "field",
      known: catalog.fields,
      slugs: [...selected.fields, ...ranged],
    },
    {
      kind: "field",
      known: [...catalog.fields, ...(catalog.sorts ?? [])],
      slugs: sorted,
    },
    {
      kind: "group",
      known: catalog.groups,
      slugs: [...listGroupingSlugs(value.grouping ?? {}), ...grouped],
    },
    {
      kind: "metric",
      known: catalog.metrics ?? [],
      slugs: selected.metrics ?? [],
    },
    { kind: "tag", known: catalog.tags, slugs: selected.tags },
  ];
}

/** The sort the reader chose; no levels says they removed the view's, and lasts as long as the view. */
function toChosenSorting(
  next: NumbersState,
  previous: NumbersState,
  viewSorting: NumbersState["sorting"],
): NumbersState["sorting"] {
  const { sorting, viewing } = next;

  if (sorting !== undefined && sorting.levels.length > 0) {
    return sorting === viewSorting ? undefined : sorting;
  }

  return viewSorting && viewing?.view === previous.viewing?.view
    ? { levels: [] }
    : undefined;
}

/** An option, linking each OEIS sequence it cites. */
function toOption(
  option: Readonly<{
    name: string;
    note: string;
    oeis?: readonly string[];
    slug: string;
  }>,
): QueryCatalogOption {
  const { name, note, oeis = [], slug } = option;

  return {
    links: oeis.map((id) => ({ href: `https://oeis.org/${id}`, label: id })),
    name,
    note: note === "" ? undefined : note,
    slug,
  };
}
