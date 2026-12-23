import { print } from "graphql";
import { createElement } from "react";
import { z } from "zod";

import {
  findUnknownSlug,
  nameOf,
  readQuery,
  toQueryInput,
} from "@codebase/presentation";

import {
  LevelDocument,
  LimitsDocument,
  NumbersDocument,
} from "../../graphql/generated/operations";

import { DefaultsLink } from "./components/defaults-link/defaults-link";
import {
  ApiError,
  COUNT_SORT,
  DEFAULT_ENUMERRANS_API_URL,
  DEFAULT_LAYOUT,
  DEFAULT_SELECTING,
  DEFAULT_SORT,
  FIELDS_HEADING,
  FILTER_PAGE_SIZE,
  LAYOUTS,
  MAX_FILTER_PAGES,
  responseSchema,
  SORTS,
  STRIPS,
  TAGS_HEADING,
  VALUE_SORT,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  ApiCatalog,
  Columns,
  NumberRow,
  NumbersCatalog,
  QueryDefaults,
} from "./numbers-page.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryCatalogOption,
  QueryFailureDescription,
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/** A slug the API does not know offers the way back to the defaults. */
export function describeFailure(
  error: Error,
): QueryFailureDescription | undefined {
  return error instanceof ApiError && error.code === "NOT_FOUND"
    ? { action: createElement(DefaultsLink), title: "Not found" }
    : undefined;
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
export async function readFilterOptions(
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

/** One page of the headings at a path, with the metrics selected. */
export async function readLevel(
  query: QueryState,
  path: readonly string[],
): Promise<QueryLevelAnswer> {
  const { level } = await queryApi(LevelDocument, {
    metrics: [...(query.selecting?.metrics ?? [])],
    query: toApiQuery(query, path),
  });

  return { headings: level.headings, total: level.pageInfo.total };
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

/** One page of the numbers at a path. */
export async function readRows(
  query: QueryState,
  path: readonly string[],
): Promise<QueryRowsAnswer<NumberRow>> {
  const { numbers } = await queryApi(NumbersDocument, {
    query: toApiQuery(query, path),
  });

  return { rows: numbers.numbers, total: numbers.pageInfo.total };
}

/**
 * The API's query for one heading's page: the state without its layout, display
 * and metrics, and the heading's path.
 */
export function toApiQuery(
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const input = toQueryInput(state);

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}

/** The selection's columns, its fields apart from its tags. */
export function toColumns(
  catalog: QueryCatalog,
  selecting: QueryState["selecting"],
): Columns {
  const tagged = new Set<string>();
  const columns: { fields: string[]; tags: string[] } = {
    fields: [],
    tags: [],
  };

  for (const { select, slug } of catalog.attributes) {
    if (select?.heading === TAGS_HEADING) tagged.add(slug);
  }

  for (const slug of selecting?.attributes ?? []) {
    columns[tagged.has(slug) ? "tags" : "fields"].push(slug);
  }

  return columns;
}

/**
 * The filter's slug from its `group/slug` reference, throwing for a reference
 * that is not one of the group.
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

/** The query bar's catalog, with no way to display yet. */
export function toQueryCatalog(catalog: ApiCatalog): NumbersCatalog {
  const attributes = toAttributes(catalog);
  const orders = [VALUE_SORT];

  for (const { slug, strips } of attributes) {
    if (strips.includes("sort")) orders.push(slug);
  }

  return {
    attributes,
    defaultSort: DEFAULT_SORT,
    displays: [],
    // The API orders numbers by one column, so these replace each other.
    exclusiveSorts: [orders],
    layouts: LAYOUTS,
    metrics: catalog.metrics.map((metric) => toOption(metric)),
    sorts: SORTS,
    views: catalog.views.map((view) => ({
      ...toOption(view),
      grouping: view.grouping,
      selecting: view.selecting ?? undefined,
      sorting: view.sorting ? { levels: view.sorting } : undefined,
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
    sorting: view?.sorting,
  };
}

/** The query drawn and read, its defaults filled in, and its columns. */
export function toShown(
  catalog: NumbersCatalog,
  value: QueryState,
): {
  columns: Columns;
  defaults: QueryDefaults;
  headers: QueryCatalogOption[];
  shown: QueryState;
} {
  const defaults = toQueryDefaults(catalog, value);
  const shown = {
    ...value,
    selecting: value.selecting ?? defaults.selecting,
    sorting: value.sorting ?? defaults.sorting,
  };

  const columns = toColumns(catalog, shown.selecting);

  return {
    columns,
    defaults,
    headers: toTableColumns(catalog, columns),
    shown,
  };
}

/** The table's columns after the carets': the number, its fields, then any tags. */
export function toTableColumns(
  catalog: QueryCatalog,
  { fields, tags }: Columns,
): QueryCatalogOption[] {
  return [
    { name: "Number", slug: "number" },
    ...fields.map((slug) => ({
      name: nameOf(catalog.attributes, slug),
      slug,
    })),
    ...(tags.length > 0 ? [{ name: "Tags", slug: "tags" }] : []),
  ];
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

/**
 * Reads the query out of a link's search, with one count sort and one sort of
 * the numbers at most, the latest of each.
 */
export function validateNumbersSearch(
  search: Record<string, unknown>,
): QueryState {
  const state = readQuery(search, {
    layout: DEFAULT_LAYOUT,
    layouts: LAYOUTS.map(({ slug }) => slug),
  });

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

/**
 * Each attribute once, as strips list them: fields, tags (grouped ones in group
 * order), then other groups.
 */
function listInOrder(
  { attributes, tags }: ApiCatalog,
  tagged: ReadonlyMap<string, unknown>,
): ApiCatalog["attributes"] {
  const alone = new Map<string, ApiCatalog["attributes"][number]>();
  const fields: ApiCatalog["attributes"] = [];
  const grouped: ApiCatalog["attributes"] = [];
  const inTags: ApiCatalog["attributes"] = [];
  const rest: ApiCatalog["attributes"] = [];

  for (const attribute of attributes) {
    const { isDiscrete, isNumeric, slug } = attribute;

    if (!tagged.has(slug)) (isNumeric ? fields : rest).push(attribute);
    else if (isDiscrete) grouped.push(attribute);
    else alone.set(slug, attribute);
  }

  // The API holds an attribute per tag, so one that is not alone is grouped.
  for (const { slug } of tags) {
    const next = alone.get(slug) ?? grouped.shift();

    if (next !== undefined) inTags.push(next);
  }

  return [...fields, ...inTags, ...rest];
}

/** One of the API's attributes; its tag, if any, says how selecting reads it. */
function toAttribute(
  attribute: ApiCatalog["attributes"][number],
  oeis: readonly string[] = [],
  tag?: ApiCatalog["tags"][number],
): QueryAttribute {
  const { isDiscrete, isNumeric, note, strips } = attribute;
  return {
    ...toOption({ ...attribute, oeis }),
    ...(isNumeric ? { continuous: { kind: "number" } } : {}),
    ...(isDiscrete ? { discrete: {} } : {}),
    ...(strips.includes("SELECT") ? { select: toSelect(note, tag) } : {}),
    strips: strips.map((strip) => STRIPS[strip]),
  };
}

/** The API's attributes as the strips read them. */
function toAttributes(catalog: ApiCatalog): QueryAttribute[] {
  const cited = new Map<string, readonly string[]>();
  const tagged = new Map<string, ApiCatalog["tags"][number]>();
  const listed: QueryAttribute[] = [];

  for (const list of [catalog.tags, catalog.groups, catalog.fields]) {
    for (const { oeis, slug } of list) cited.set(slug, oeis);
  }

  for (const tag of catalog.tags) tagged.set(tag.slug, tag);

  for (const attribute of listInOrder(catalog, tagged)) {
    const { slug } = attribute;

    listed.push(toAttribute(attribute, cited.get(slug), tagged.get(slug)));
  }

  return listed;
}

/** An option, linking each OEIS sequence it cites. */
function toOption(
  option: Readonly<{
    name: string;
    note: string;
    oeis?: readonly string[];
    slug: string;
  }>,
): Omit<QueryCatalogOption, "children"> {
  const { name, note, oeis = [], slug } = option;

  return {
    links: oeis.map((id) => ({ href: `https://oeis.org/${id}`, label: id })),
    name,
    note: note === "" ? undefined : note,
    slug,
  };
}

/** The Select menu's branch for an attribute, and its tag's own note there. */
function toSelect(
  note: string,
  tag?: ApiCatalog["tags"][number],
): QueryAttribute["select"] {
  if (tag === undefined) return { heading: FIELDS_HEADING };

  // An empty tag note leaves the attribute's own.
  return tag.note === "" || tag.note === note
    ? { heading: TAGS_HEADING }
    : { heading: TAGS_HEADING, note: tag.note };
}
