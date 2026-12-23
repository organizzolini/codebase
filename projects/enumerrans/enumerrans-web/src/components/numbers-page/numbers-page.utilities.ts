import { print } from "graphql";
import { z } from "zod";

import { nameOf, toQueryInput } from "@codebase/presentation";

import { LimitsDocument } from "../../graphql/generated/operations";

import { fitOpen } from "./hooks/use-open-paths/use-open-paths.utilities";
import {
  ApiError,
  COUNT_SORT,
  DECIMAL_PLACES,
  DEFAULT_ENUMERRANS_API_URL,
  DEFAULT_SELECTING,
  DEFAULT_SORT,
  FIELDS_HEADING,
  LAYOUTS,
  responseSchema,
  searchSchema,
  SORTS,
  STRIPS,
  TAGS_HEADING,
  VALUE_SORT,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  ApiCatalog,
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "./numbers-page.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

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
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const input = toQueryInput(state);

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}

/** Dims rows that await the next page. */
export function toBusyClassName(isBusy: boolean, className = ""): string {
  return isBusy ? `${className} opacity-50`.trim() : className;
}

/** A changed query less the defaults drawn with it; a view's removed sort becomes no levels. */
export function toChosen(
  next: QueryState,
  previous: QueryState,
  defaults: Pick<QueryDefaults, "selecting" | "sorting">,
): QueryState {
  const { selecting, sorting: _sorting, ...chosen } = next;
  const sorting = toChosenSorting(next, previous, defaults.sorting);

  return {
    ...chosen,
    ...(selecting === defaults.selecting ? {} : { selecting }),
    ...(sorting && { sorting }),
  };
}

/** How many columns a table of this selection has, beside its carets'. */
export function toColumnCount(selecting: Columns | undefined): number {
  const { fields = [], tags = [] } = selecting ?? {};

  return 1 + fields.length + (tags.length > 0 ? 1 : 0);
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

/** What was thrown, as an Error. */
export function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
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
  return nameOf(catalog.attributes, slug);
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
      selecting: view.selecting && {
        attributes: [...view.selecting.fields, ...view.selecting.tags],
      },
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

/**
 * Reads the query out of a link's search, mending what is invalid or too long.
 */
export function validateNumbersSearch(
  search: Record<string, unknown>,
): QueryState {
  const state = fitOpen(searchSchema.parse(search));

  return state.sorting === undefined
    ? state
    : { ...state, sorting: { levels: latestSortLevels(state.sorting.levels) } };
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

/** The groups the grouping names, and the attributes the rules pick or compare. */
function listFilterSlugs(value: QueryState): {
  grouped: string[];
  picked: string[];
  ranged: string[];
} {
  const grouped = listGroupingSlugs(value.grouping ?? {});
  const picked: string[] = [];
  const ranged: string[] = [];

  for (const { field, operator } of value.filtering?.rules ?? []) {
    if (operator === "IS") picked.push(field);
    else ranged.push(field);
  }

  return { grouped, picked, ranged };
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

/** Every slug the query names, by the kind of catalog option it must be. */
function listNamedSlugs(
  catalog: QueryCatalog,
  value: QueryState,
): {
  kind: string;
  known: readonly QueryCatalogOption[];
  slugs: readonly string[];
}[] {
  const { grouped, picked, ranged } = listFilterSlugs(value);
  const selected: NonNullable<QueryState["selecting"]> = value.selecting ?? {
    attributes: [],
  };
  const sorted = (value.sorting?.levels ?? []).map(({ slug }) => slug);
  const offered = toOffered(catalog);

  return [
    { kind: "field", known: offered.select, slugs: selected.attributes },
    { kind: "field", known: offered.filter, slugs: ranged },
    { kind: "field", known: offered.sort, slugs: sorted },
    { kind: "group", known: offered.filter, slugs: picked },
    { kind: "group", known: offered.group, slugs: grouped },
    {
      kind: "metric",
      known: catalog.metrics ?? [],
      slugs: selected.metrics ?? [],
    },
  ];
}

/** One of the API's attributes; its tag, if any, says how selecting reads it. */
function toAttribute(
  attribute: ApiCatalog["attributes"][number],
  oeis: readonly string[] = [],
  tag?: ApiCatalog["tags"][number],
): QueryAttribute {
  const { isDiscrete, isNumeric, note, strips } = attribute;
  const select = {
    heading: tag === undefined ? FIELDS_HEADING : TAGS_HEADING,
    ...(tag === undefined || tag.note === note ? {} : { note: tag.note }),
  };

  return {
    ...toOption({ ...attribute, oeis }),
    ...(isNumeric ? { continuous: { kind: "number" } } : {}),
    ...(isDiscrete ? { discrete: {} } : {}),
    ...(strips.includes("SELECT") ? { select } : {}),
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

/** The sort the reader chose; no levels says they removed the view's, and lasts as long as the view. */
function toChosenSorting(
  next: QueryState,
  previous: QueryState,
  viewSorting: QueryState["sorting"],
): QueryState["sorting"] {
  const { sorting, viewing } = next;

  if (sorting !== undefined && sorting.levels.length > 0) {
    return sorting === viewSorting ? undefined : sorting;
  }

  return viewSorting && viewing?.view === previous.viewing?.view
    ? { levels: [] }
    : undefined;
}

/** What each strip offers: its attributes, and for sorting the extra sorts. */
function toOffered({
  attributes,
  sorts = [],
}: QueryCatalog): Record<
  QueryAttribute["strips"][number],
  QueryCatalogOption[]
> {
  const offered: Record<
    QueryAttribute["strips"][number],
    QueryCatalogOption[]
  > = { filter: [], group: [], select: [], sort: [...sorts] };

  for (const attribute of attributes) {
    for (const strip of attribute.strips) offered[strip].push(attribute);
  }

  return offered;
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
