import { print } from "graphql";
import { z } from "zod";

import {
  DEFAULT_PAGE_SIZE,
  setSlice,
  toQueryInput,
} from "@codebase/presentation";

import { LevelDocument } from "../../graphql/generated/operations";

import {
  ApiError,
  COUNT_SORT,
  DECIMAL_PLACES,
  DEFAULT_ENUMERRANS_API_URL,
  DEFAULT_SELECTING,
  FILTER_PAGE_SIZE,
  LAYOUTS,
  MAX_FILTER_PAGES,
  PATH_SEPARATOR,
  responseSchema,
  searchSchema,
  SORTS,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  ApiCatalog,
  NumbersCatalog,
  QueryDefaults,
} from "./numbers-page.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/** Closes every heading of a level, counted from 0, and what they hold. */
export function collapseLevel(value: QueryState, level: number): QueryState {
  return withOpenPaths(
    value,
    Object.entries(value.open ?? {}).filter(
      ([key]) => key.split(PATH_SEPARATOR).length <= level,
    ),
  );
}

/** Opens the drawn headings of a level, each keeping any page it was on. */
export function expandLevel(
  value: QueryState,
  drawn: readonly string[],
  level: number,
): QueryState {
  const open = { ...value.open };

  for (const key of drawn) {
    if (key.split(PATH_SEPARATOR).length === level + 1) open[key] ??= 1;
  }

  return withOpenPaths(value, Object.entries(open));
}

/**
 * The first slug the query names that the catalog lacks, as the API's
 * error, so that no read is made for it.
 */
export function findUnknownSlug(
  catalog: QueryCatalog,
  value: QueryState,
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

/** Whether a level draws its own pager; the query bar pages the top. */
export function isPagedLevel(level: {
  page: number;
  path: readonly string[];
  size: number;
  total: number | undefined;
}): boolean {
  const { page, path, size, total } = level;

  return path.length > 0 && total !== undefined && (total > size || page > 1);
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

/**
 * The query the API is asked for one heading's page: the state without its
 * layout and display, and the path of the heading opened.
 */
export function toApiQuery(
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const input = toQueryInput(state);

  return {
    ...input,
    ...(input.sorting === undefined
      ? {}
      : { sorting: { levels: latestSortLevels(input.sorting.levels) } }),
    ...(path.length === 0 ? {} : { path: [...path] }),
  };
}

/** Dims rows that await the next page. */
export function toBusyClassName(isBusy: boolean, className = ""): string {
  return isBusy ? `${className} opacity-50`.trim() : className;
}

/** How many columns a table of this selection has. */
export function toColumnCount(selecting: QueryState["selecting"]): number {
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
  value: QueryState,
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

/** The name a heading's path goes by in the query's `open`. */
export function toPathKey(path: readonly string[]): string {
  return path.join(PATH_SEPARATOR);
}

/** The query bar's catalog: metrics as displays, fields as ranges. */
export function toQueryCatalog(catalog: ApiCatalog): NumbersCatalog {
  return {
    displays: catalog.metrics.map((metric) => toOption(metric)),
    fields: catalog.fields.map((field) => ({
      ...toOption(field),
      numeric: true,
    })),
    groups: catalog.groups.map((group) => toOption(group)),
    layouts: LAYOUTS,
    sorts: SORTS,
    tags: catalog.tags.map((tag) => toOption(tag)),
    views: catalog.views.map((view) => ({
      ...toOption(view),
      grouping: view.grouping,
      selecting: view.selecting,
    })),
  };
}

/** The levels and selection a query takes, its view's before the defaults. */
export function toQueryDefaults(
  catalog: NumbersCatalog,
  value: QueryState,
): QueryDefaults {
  const view = catalog.views.find(({ slug }) => slug === value.viewing?.view);

  return {
    depth: toGroupingLevels(catalog, value).length,
    selecting: view?.selecting ?? DEFAULT_SELECTING,
  };
}

/**
 * Reads the query out of a link's search, mending what is invalid.
 */
export function validateNumbersSearch(
  search: Record<string, unknown>,
): QueryState {
  return searchSchema.parse(search);
}

/**
 * The query with an opened heading on another page, or every level at another size.
 */
export function withHeadingPagination(
  value: QueryState,
  path: readonly string[],
  pagination: { page: number; size: number },
): QueryState {
  return pagination.size === (value.pagination?.size ?? DEFAULT_PAGE_SIZE)
    ? { ...value, open: { ...value.open, [toPathKey(path)]: pagination.page } }
    : setSlice(value, "pagination", pagination);
}

/**
 * Opens a heading at its first page, or closes it and what it holds.
 */
export function withOpen(
  value: QueryState,
  path: readonly string[],
  isOpen: boolean,
): QueryState {
  const key = toPathKey(path);
  const others = Object.entries(value.open ?? {}).filter(
    ([other]) => other !== key && !other.startsWith(`${key}${PATH_SEPARATOR}`),
  );

  return withOpenPaths(value, isOpen ? [...others, [key, 1]] : others);
}

// 🔏 Private Functions

/** The sort levels the API takes: only the latest chosen count level and field level. */
function latestSortLevels<TLevel extends { slug: string }>(
  levels: readonly TLevel[],
): TLevel[] {
  const lastCount = levels.findLastIndex(({ slug }) => slug === COUNT_SORT);
  const lastField = levels.findLastIndex(({ slug }) => slug !== COUNT_SORT);

  return levels.filter(
    (_level, index) => index === lastCount || index === lastField,
  );
}

/** The fields and groups the filter rules name. */
function listFilterSlugs(value: QueryState): {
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
  | NonNullable<QueryState["grouping"]>
  | { filters?: never; levels?: never }): string[] {
  const slugs = [...levels];

  for (const reference of filters) {
    slugs.push(reference.slice(0, reference.indexOf("/")));
  }

  return slugs;
}

/** Every slug the query names, by the kind of catalog option it must be. */
function listNamedSlugs(
  catalog: QueryCatalog,
  value: QueryState,
): {
  kind: string;
  known: readonly QueryCatalogOption[];
  slugs: readonly string[];
}[] {
  const { grouped, ranged } = listFilterSlugs(value);
  const selected = value.selecting ?? { fields: [], tags: [] };
  const sorted = (value.sorting?.levels ?? []).map(({ slug }) => slug);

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
    { kind: "tag", known: catalog.tags, slugs: selected.tags },
  ];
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

/** The query with these headings open; none leaves no `open` behind. */
function withOpenPaths(
  value: QueryState,
  entries: readonly (readonly [string, number])[],
): QueryState {
  const { open: _open, ...rest } = value;

  return entries.length === 0
    ? rest
    : { ...rest, open: Object.fromEntries(entries) };
}
