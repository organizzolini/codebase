import { hashKey } from "@tanstack/react-query";

import {
  listMissingRules,
  readRules,
  toKnownQuery,
} from "@codebase/presentation";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type {
  ViewLink,
  ViewSearch,
} from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { QueryFilterRule, RequiredFilter } from "@codebase/presentation";

// 🌎 Public Functions

/** The key of every attribute there is: each field and each of its values. */
export function listAttributeKeys(
  facets: readonly Readonly<{
    id: string;
    isDerived: boolean;
    values: readonly Readonly<{ id: string }>[];
  }>[],
): ReadonlySet<string> {
  const keys = new Set<string>();

  for (const { id, isDerived, values } of facets) {
    if (isDerived) continue;

    keys.add(id);

    for (const value of values) keys.add(value.id);
  }

  return keys;
}

/**
 * Each view naming only attributes the database has, as the API refuses others, and each required filter; one matching nothing is left out.
 */
export function listKnownViews(
  facets: Parameters<typeof listAttributeKeys>[0],
  attributes: readonly RequiredFilter[],
): ViewLink[] {
  const known = listAttributeKeys(facets);
  const views: ViewLink[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of VIEWS) {
    const search = toKnownQuery(view.search, known);

    if (search === undefined) continue;

    views.push({
      ...view,
      search: { ...search, ...toRequiredSearch(search, attributes) },
    });
  }

  return views;
}

/**
 * What a link is to hold: of its view, what the database has, and the default of each required filter; none where it holds both.
 */
export function toKnownView(
  search: Readonly<ViewSearch>,
  facets: Parameters<typeof listAttributeKeys>[0],
  attributes: readonly RequiredFilter[],
): undefined | ViewSearch {
  const held = hashView(search);
  const views = new Map<string, ViewSearch>();

  // A loop rather than a callback keeps the call stack shallow.
  for (const offered of VIEWS) {
    views.set(hashView(offered.search), offered.search);
  }

  const view = views.get(held);

  if (view === undefined) return toRequiredSearch(search, attributes);

  const present = toKnownQuery(view, listAttributeKeys(facets)) ?? {};
  const known = { ...present, ...toRequiredSearch(present, attributes) };

  if (hashView(known) === held) return undefined;

  const rules = listShownRules(search, known);

  return {
    filtering: rules.length > 0 ? { rules } : undefined,
    grouping: known.grouping,
    sorting: known.sorting,
  };
}

// 🔏 Private Functions

/** What a view narrows, groups and sorts by, as one key. */
function hashView({ filtering, grouping, sorting }: ViewSearch): string {
  const rules: unknown[] = [];

  // A rule may write out that it is not negated.
  for (const { negated, ...rule } of readRules(filtering?.rules)) {
    rules.push([rule, negated === true]);
  }

  return hashKey([rules, grouping?.levels ?? [], sorting?.levels ?? []]);
}

/** The days a link shows, which are no part of its view, then a view's rules. */
function listShownRules(
  { filtering }: ViewSearch,
  view: ViewSearch,
): QueryFilterRule[] {
  const rules = filtering?.rules ?? [];
  const narrowing = new Set(readRules(rules));

  return [
    ...rules.filter((rule) => !narrowing.has(rule)),
    ...(view.filtering?.rules ?? []),
  ];
}

/** The filter with each required one it lacks ahead of it; none where it lacks none. */
function toRequiredSearch(
  { filtering }: ViewSearch,
  attributes: readonly RequiredFilter[],
): Pick<ViewSearch, "filtering"> | undefined {
  const rules = filtering?.rules ?? [];
  const missing = listMissingRules(rules, attributes);

  return missing.length === 0
    ? undefined
    : { filtering: { rules: [...missing, ...rules] } };
}
