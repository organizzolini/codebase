import {
  PICKING_OPERATORS,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
  VALUE_OPTIONAL_OPERATORS,
} from "../../../query-bar/query-bar.constants";
import { PATH_SEPARATOR, SCORING_OPERATORS } from "../../query-link.constants";
import { toPathKey, withOpenPaths } from "../../query-link.utilities";

import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryFilterRule,
  QueryState,
} from "../../../query-bar/query-bar.types";
import type {
  QueryChosenDefaults,
  QueryUnknownSlug,
} from "../../query-link.types";
import type { UseQueryCatalogResult } from "../use-query-catalog/use-query-catalog.types";
import type { UseQuerySlicesResult } from "./use-query-slices.types";

// 🧩 Hook

/**
 * Reads and fills in what a query's slices name.
 */
export function useQuerySlices(): UseQuerySlicesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    canScore,
    findRequired,
    findUnknownSlug,
    toChosen,
    withOpen,
    withRequiredFilters,
  };
}

// 🔏 Private Functions

/** Whether an attribute takes an operator that scores, so relevance sorts. */
function canScore(attributes: QueryCatalog["attributes"]): boolean {
  for (const attribute of attributes) {
    for (const operator of attribute.operators ?? []) {
      if (SCORING_OPERATORS.has(operator)) return true;
    }
  }

  return false;
}

/** The rules meeting a required filter, and those that alone meet theirs. */
function findRequired(
  rules: readonly QueryFilterRule[],
  catalog: QueryCatalog,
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
function findUnknownSlug(
  catalog: QueryCatalog,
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

/** Whether any of a slice's lists names anything. */
function isNaming(...lists: (readonly unknown[] | undefined)[]): boolean {
  // A loop rather than a callback keeps the call stack shallow.
  for (const list of lists) {
    if (list !== undefined && list.length > 0) return true;
  }

  return false;
}

/** Whether relevance alone sorts a query. */
function isRanked({ sorting }: QueryState): boolean {
  const [first, ...others] = sorting?.facets ?? [];

  return first?.field === RELEVANCE_SORT && others.length === 0;
}

/**
 * Whether a rule meets a required filter: on its attribute, no alternative, finished.
 */
function isRequiredRule(
  rule: QueryFilterRule,
  { attributes }: QueryCatalog,
): boolean {
  const { either, field, operator, values } = rule;
  const isUnfinished =
    !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

  if (either !== undefined || isUnfinished) return false;

  // Loops rather than callbacks keep these call stacks shallow.
  for (const { isFilteringRequired, slug } of attributes) {
    if (slug === field && isFilteringRequired) return true;
  }

  return false;
}

/** The groups the grouping names, and the attributes the rules pick or compare. */
function listFilterSlugs(value: QueryState): {
  grouped: readonly string[];
  picked: string[];
  ranged: string[];
} {
  const grouped = value.grouping?.facets ?? [];
  const picked: string[] = [];
  const ranged: string[] = [];

  for (const { field, operator } of value.filtering?.rules ?? []) {
    if (PICKING_OPERATORS.has(operator)) picked.push(field);
    else ranged.push(field);
  }

  return { grouped, picked, ranged };
}

/** Every slug the query names, by the kind of catalog option it must be. */
function listNamedSlugs(
  catalog: QueryCatalog,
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

  // Relevance is the strips' own sort, which no catalog need list.
  if (canScore(catalog.attributes)) offered.sort.push(RELEVANCE_OPTION);

  for (const { field } of value.sorting?.facets ?? []) sorted.push(field);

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

/** A changed query less the defaults drawn with it, if read; a view's removed sort becomes no facets. */
function toChosen(
  next: QueryState,
  previous: QueryState,
  defaults: Readonly<QueryChosenDefaults> | undefined,
): QueryState {
  if (defaults === undefined) return toUnreadChosen(next, previous);

  const { selecting, sorting: _sorting, ...chosen } = next;
  const { grouping: _grouping, ...ungrouped } = chosen;
  const grouping =
    defaults.grouping && toChosenGrouping(next, previous, defaults.grouping);
  const sorting = toChosenSorting(next, previous, defaults.sorting);

  return {
    ...(defaults.grouping ? ungrouped : chosen),
    // By value and order: a part added then removed is the default again.
    ...(JSON.stringify(selecting) === JSON.stringify(defaults.selecting)
      ? {}
      : { selecting }),
    ...(sorting && { sorting }),
    ...(grouping && { grouping }),
  };
}

/** The grouping the reader chose; no facets says they removed the default, and lasts as long as the view. */
function toChosenGrouping(
  { grouping, viewing }: QueryState,
  previous: QueryState,
  standard: NonNullable<QueryState["grouping"]>,
): QueryState["grouping"] {
  if (JSON.stringify(grouping) === JSON.stringify(standard)) return undefined;

  // Absent would bring the default back, unless another view asks for it.
  return grouping === undefined && viewing?.view === previous.viewing?.view
    ? { facets: [] }
    : grouping;
}

/** The sort the reader chose; no facets says they removed the view's, and lasts as long as the view. */
function toChosenSorting(
  next: QueryState,
  previous: QueryState,
  viewSorting: QueryState["sorting"],
): QueryState["sorting"] {
  const { sorting, viewing } = next;

  if (sorting !== undefined && sorting.facets.length > 0) {
    return sorting === viewSorting ? undefined : sorting;
  }

  // Relevance stands in for the view's sort, which returns once it is gone.
  if (sorting === undefined && isRanked(previous)) return undefined;

  return viewSorting && viewing?.view === previous.viewing?.view
    ? { facets: [] }
    : undefined;
}

/** What each strip offers: its attributes, and for sorting the extra sorts. */
function toOffered({
  attributes,
  sorts = [],
}: QueryCatalog): Record<
  "filter" | "group" | "select" | "sort",
  QueryCatalogOption[]
> {
  const offered: ReturnType<typeof toOffered> = {
    filter: [],
    group: [],
    select: [],
    sort: [...sorts],
  };
  /** Each root alone, and nothing for any other slug. */
  const roots = new Map<string, Attribute[]>();

  for (const attribute of attributes) {
    roots.set(
      attribute.slug,
      attribute.parents.length === 0 ? [attribute] : [],
    );
  }

  for (const attribute of attributes) {
    const offers = {
      filter: attribute.isFilterable || attribute.isFilteringRequired,
      group: attribute.isGroupable || attribute.isGroupingRequired,
      sort: attribute.isSortable,
    };
    // A root is offered wherever anything of its is.
    const named: QueryCatalogOption[] = [attribute];

    for (const { slug } of attribute.parents) {
      named.push(...(roots.get(slug) ?? []));
    }

    // A value is under no root and is no field: no strip names it as one.
    for (const strip of ["filter", "group", "sort"] as const) {
      offered[strip].push(
        ...(offers[strip] &&
        (named.length > 1 || attribute.parents.length === 0)
          ? named
          : []),
      );
    }

    offered.select.push(...(attribute.isSelectable ? [attribute] : []));

    // Grouped by its steps, and filtered by those with ready-made ranges.
    for (const step of attribute.groupingSteps ?? []) {
      offered.group.push(...(offers.group ? [step] : []));
      offered.filter.push(
        ...(offers.filter && step.buckets?.length ? [step] : []),
      );
    }
  }

  return offered;
}

/** A changed query whose defaults are unread: an empty slice says something was removed only where the link named it. */
function toUnreadChosen(next: QueryState, previous: QueryState): QueryState {
  const { grouping, selecting, sorting, ...chosen } = next;
  const emptied: Pick<QueryState, "grouping" | "selecting" | "sorting"> = {};

  // As after the read, a removal lasts as long as the view.
  if (next.viewing?.view === previous.viewing?.view) {
    if (previous.grouping) emptied.grouping = { facets: [] };
    if (previous.selecting) emptied.selecting = { attributes: [] };
    if (previous.sorting && !isRanked(previous)) {
      emptied.sorting = { facets: [] };
    }
  }

  return {
    ...chosen,
    ...emptied,
    ...(isNaming(grouping?.facets) && { grouping }),
    ...(isNaming(selecting?.attributes, selecting?.metrics) && { selecting }),
    ...(isNaming(sorting?.facets) && { sorting }),
  };
}

/**
 * Opens a heading at its first page, or closes it and what it holds.
 */
function withOpen(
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

/**
 * The query with each required filter's default it lacks, else itself. Without
 * its own filter, it starts from its view's.
 */
function withRequiredFilters(
  state: QueryState,
  catalog: QueryCatalog,
  findOption: UseQueryCatalogResult["findOption"],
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
    const { defaultFilter, isFilteringRequired, slug } = attribute;

    if (isFilteringRequired && defaultFilter && !met.has(slug)) {
      missing.push({ field: slug, ...defaultFilter });
    }
  }

  return missing.length === 0
    ? state
    : { ...state, filtering: { rules: [...missing, ...rules] } };
}
