import {
  ALTERNATIVE_SCORED_OPERATORS,
  PICKING_OPERATORS,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
  SCORED_OPERATORS,
  VALUE_OPTIONAL_OPERATORS,
} from "../query-bar/query-bar.constants";
import { findOption } from "../query-bar/query-bar.utilities";

import {
  OPEN_COUNTED_PAGE,
  OPEN_MAXIMUM_LENGTH,
  PATH_SEPARATOR,
  searchSchema,
} from "./query-link.constants";

import type { Attribute } from "../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  AnyQueryCatalog,
  QueryAttribute,
  QueryCatalogOption,
  QueryFilterRule,
  QueryState,
} from "../query-bar/query-bar.types";
import type {
  QueryChosenDefaults,
  QueryLevelPage,
  QueryReadOptions,
  QueryUnknownSlug,
} from "./query-link.types";

// 🌎 Public Functions

/** Whether an attribute takes an operator that scores, so relevance sorts. */
export function canScore(attributes: AnyQueryCatalog["attributes"]): boolean {
  const scored = new Set<string>([
    ...SCORED_OPERATORS,
    ...ALTERNATIVE_SCORED_OPERATORS,
  ]);

  for (const attribute of attributes) {
    let operators: readonly string[] = [];

    if (!("strips" in attribute)) {
      operators = attribute.operators ?? [];
    } else if (attribute.continuous?.kind === "text") {
      operators = attribute.continuous.operators;
    }

    for (const operator of operators) {
      if (scored.has(operator)) return true;
    }
  }

  return false;
}

/** The rules meeting a required filter, and those that alone meet theirs. */
export function findRequired(
  rules: readonly QueryFilterRule[],
  catalog: AnyQueryCatalog,
): { only: Set<QueryFilterRule>; required: Set<QueryFilterRule> } {
  const required = new Set<QueryFilterRule>();
  const only = new Map<string, QueryFilterRule | undefined>();

  for (const rule of rules) {
    if (isRequiredRule(rule, catalog)) {
      required.add(rule);
      only.set(rule.field, only.has(rule.field) ? undefined : rule);
    }
  }

  return {
    only: new Set([...only.values()].filter((rule) => rule !== undefined)),
    required,
  };
}

/** The first slug the query names that the catalog lacks, so that no read is made for it. */
export function findUnknownSlug(
  catalog: AnyQueryCatalog,
  value: QueryState,
): QueryUnknownSlug | undefined {
  const filtered = listFilterSlugs(value);

  for (const { kind, known, slugs } of listNamedSlugs(
    catalog,
    value,
    filtered,
  )) {
    const slug = slugs.find(
      (named) => !known.some((option) => option.slug === named),
    );

    if (slug !== undefined) return { kind, slug };
  }

  return undefined;
}

/** The query with only the first open paths the link has room for. */
export function fitOpen(value: QueryState): QueryState {
  const entries = Object.entries(value.open ?? {});
  let length = toEncodedLength("open") + toEncodedLength("{}") + 1;
  let fitting = 0;

  for (const [key] of entries) {
    const entry = `${JSON.stringify(key)}:${OPEN_COUNTED_PAGE}`;

    length += toEncodedLength(entry);
    if (fitting > 0) length += toEncodedLength(",");
    if (length > OPEN_MAXIMUM_LENGTH) break;
    fitting += 1;
  }

  return fitting === entries.length
    ? value
    : withOpenPaths(value, entries.slice(0, fitting));
}

/**
 * Whether a rule meets a required filter: on its attribute, no alternative, finished.
 */
export function isRequiredRule(
  rule: QueryFilterRule,
  { attributes }: AnyQueryCatalog,
): boolean {
  const { either, field, operator, values } = rule;
  const isUnfinished =
    !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

  if (either !== undefined || isUnfinished) return false;

  // Loops rather than callbacks keep these call stacks shallow.
  for (const attribute of attributes) {
    const isKept =
      "strips" in attribute
        ? attribute.required !== undefined
        : attribute.isFilteringRequired;

    if (attribute.slug === field && isKept) return true;
  }

  return false;
}

/** Changed rules with any required filter they lost put back, else `previous`. */
export function keepRequired(
  next: readonly QueryFilterRule[],
  previous: readonly QueryFilterRule[],
  required: ReadonlySet<QueryFilterRule>,
): readonly QueryFilterRule[] {
  if (required.size === 0) return next;

  const kept = [...next];
  const met = new Set<string>();

  // A required filter is met by any finished rule of it with no alternative.
  for (const { either, field, operator, values } of next) {
    const isUnfinished =
      !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

    if (either === undefined && !isUnfinished) met.add(field);
  }

  for (const [index, rule] of previous.entries()) {
    if (required.has(rule) && !met.has(rule.field)) {
      met.add(rule.field);
      kept.splice(index, 0, rule);
    }
  }

  let isSame = kept.length === previous.length;

  for (const [index, rule] of kept.entries()) {
    isSame &&= rule === previous[index];
  }

  return isSame ? previous : kept;
}

/**
 * Reads the query out of a link's search, dropping what is invalid or too long.
 */
export function readQuery(
  search: Record<string, unknown>,
  options: Readonly<QueryReadOptions>,
): QueryState {
  const { exclusiveSorts = [], layout, layouts } = options;
  const read = searchSchema.parse(search);
  const state = fitOpen({
    ...read,
    layout: layouts.includes(read.layout) ? read.layout : layout,
  });

  return state.sorting === undefined
    ? state
    : {
        ...state,
        sorting: {
          levels: latestSortLevels(state.sorting.levels, exclusiveSorts),
        },
      };
}

/** A changed query less the defaults drawn with it; a view's removed sort becomes no levels. */
export function toChosen(
  next: QueryState,
  previous: QueryState,
  defaults: Readonly<QueryChosenDefaults>,
): QueryState {
  const { selecting, sorting: _sorting, ...chosen } = next;
  const sorting = toChosenSorting(next, previous, defaults.sorting);

  return {
    ...chosen,
    // By value and order: a part added then removed is the default again.
    ...(JSON.stringify(selecting) === JSON.stringify(defaults.selecting)
      ? {}
      : { selecting }),
    ...(sorting && { sorting }),
  };
}

/** The page of one level: the query's at the top, else the one `open` holds. */
export function toLevelPage(
  value: QueryState,
  path: readonly string[],
  defaultPageSize: number,
): QueryLevelPage {
  const size = value.pagination?.size ?? defaultPageSize;

  if (path.length === 0) {
    // A read is given its page and size, so none takes a default of its own.
    const pagination = value.pagination ?? { page: 1, size };

    return { page: pagination.page, query: { ...value, pagination }, size };
  }

  const page = value.open?.[toPathKey(path)] ?? 1;

  return { page, query: { ...value, pagination: { page, size } }, size };
}

/** The name a heading's path goes by in the query's `open`. */
export function toPathKey(path: readonly string[]): string {
  return path.join(PATH_SEPARATOR);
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

/** The query with these headings open; none leaves no `open` behind. */
export function withOpenPaths(
  value: QueryState,
  entries: readonly (readonly [string, number])[],
): QueryState {
  const { open: _open, ...rest } = value;

  return entries.length === 0
    ? rest
    : { ...rest, open: Object.fromEntries(entries) };
}

/**
 * The query with each required filter's default it lacks, else itself. Without
 * its own filter, it starts from its view's.
 */
export function withRequiredFilters(
  state: QueryState,
  catalog: AnyQueryCatalog,
): QueryState {
  const {
    filtering = findOption(catalog.views, state.viewing?.view ?? "")?.query
      ?.filtering,
  } = state;
  const rules = filtering?.rules ?? [];
  const met = new Set<string>();
  const missing: QueryFilterRule[] = [];

  for (const rule of rules) {
    if (isRequiredRule(rule, catalog)) met.add(rule.field);
  }

  for (const attribute of catalog.attributes) {
    const { slug } = attribute;
    let rule: QueryFilterRule | undefined;

    if ("strips" in attribute) {
      rule = attribute.required?.rule;
    } else if (attribute.isFilteringRequired && attribute.defaultFilter) {
      rule = { field: slug, ...attribute.defaultFilter };
    }

    if (rule !== undefined && !met.has(slug)) missing.push(rule);
  }

  return missing.length === 0
    ? state
    : { ...state, filtering: { rules: [...missing, ...rules] } };
}

// 🔏 Private Functions

/** Adds what each strip offers of the shared attribute shape. */
function addShared(
  offered: ReturnType<typeof toOffered>,
  attributes: AnyQueryCatalog["attributes"],
): void {
  const shared = new Map<string, Attribute>();

  for (const attribute of attributes) {
    if (!("strips" in attribute)) shared.set(attribute.slug, attribute);
  }

  for (const attribute of shared.values()) {
    const { isFilterable, isFilteringRequired, isGroupable } = attribute;
    const isGrouped =
      isGroupable === true || attribute.isGroupingRequired === true;
    const strips = [
      ["filter", isFilterable === true || isFilteringRequired],
      ["group", isGrouped],
      ["sort", attribute.isSortable === true],
    ] as const;
    // A root is offered wherever anything of its is.
    const named: QueryCatalogOption[] = [attribute];

    for (const { slug } of attribute.parents ?? []) {
      const parent = shared.get(slug);

      if (parent && !parent.parents?.length) named.push(parent);
    }

    // A value is under no root and is no field: no strip names it as one.
    const isValue = named.length === 1 && Boolean(attribute.parents?.length);

    for (const [strip, isOffered] of strips) {
      if (isOffered && !isValue) offered[strip].push(...named);
    }

    if (attribute.isSelectable === true) offered.select.push(attribute);
    if (isGrouped) offered.group.push(...(attribute.groupingSteps ?? []));
  }
}

/** The sort levels that apply: the latest of each field and of each exclusive set. */
function latestSortLevels<TLevel extends { field: string }>(
  levels: readonly TLevel[],
  exclusiveSorts: readonly (readonly string[])[],
): TLevel[] {
  const latest = new Map<readonly string[] | string, TLevel>();

  for (const level of levels) {
    const key =
      exclusiveSorts.find((set) => set.includes(level.field)) ?? level.field;

    // Deleted first, so that the order is that of the levels kept.
    latest.delete(key);
    latest.set(key, level);
  }

  return [...latest.values()];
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
    if (PICKING_OPERATORS.has(operator)) picked.push(field);
    else ranged.push(field);
  }

  return { grouped, picked, ranged };
}

/** The groups a grouping's levels and chosen headings name. */
function listGroupingSlugs({
  filters = [],
  levels = [],
  lists = [],
}: Partial<{
  filters: readonly string[];
  levels: readonly string[];
  lists: readonly (readonly string[])[];
}>): string[] {
  const slugs = [...levels];

  for (const reference of [...filters, ...lists.flat()]) {
    const end = reference.indexOf("/");

    slugs.push(end === -1 ? reference : reference.slice(0, end));
  }

  return slugs;
}

/** Every slug the query names, by the kind of catalog option it must be. */
function listNamedSlugs(
  catalog: AnyQueryCatalog,
  value: QueryState,
  { grouped, picked, ranged }: ReturnType<typeof listFilterSlugs>,
): {
  kind: string;
  known: readonly QueryCatalogOption[];
  slugs: readonly string[];
}[] {
  const selected: NonNullable<QueryState["selecting"]> = value.selecting ?? {
    attributes: [],
  };
  const sorted: string[] = [];
  const offered = toOffered(catalog);
  addShared(offered, catalog.attributes);

  // Relevance is the strips' own sort, which no catalog need list.
  if (canScore(catalog.attributes)) offered.sort.push(RELEVANCE_OPTION);

  for (const { field } of value.sorting?.levels ?? []) sorted.push(field);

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

  // Relevance stands in for the view's sort, which returns once it is gone.
  const [first, ...others] = previous.sorting?.levels ?? [];
  const wasRanked = first?.field === RELEVANCE_SORT && others.length === 0;

  if (sorting === undefined && wasRanked) return undefined;

  return viewSorting && viewing?.view === previous.viewing?.view
    ? { levels: [] }
    : undefined;
}

/** How long text is once written into a link's search. */
function toEncodedLength(text: string): number {
  return new URLSearchParams([["", text]]).toString().length - 1;
}

/** What each strip offers: its attributes, and for sorting the extra sorts. */
function toOffered({
  attributes,
  sorts = [],
}: AnyQueryCatalog): Record<
  QueryAttribute["strips"][number],
  QueryCatalogOption[]
> {
  const offered: Record<
    QueryAttribute["strips"][number],
    QueryCatalogOption[]
  > = {
    filter: [],
    group: [],
    select: [],
    sort: [...sorts],
  };

  for (const attribute of attributes) {
    if (!("strips" in attribute)) continue;

    for (const strip of attribute.strips) offered[strip].push(attribute);

    // An attribute no strip offers is there to name a pick.
    if (attribute.strips.length === 0) offered.select.push(attribute);
  }

  return offered;
}
