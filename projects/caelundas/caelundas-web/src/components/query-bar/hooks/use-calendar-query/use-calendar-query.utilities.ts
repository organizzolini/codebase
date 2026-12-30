import { hashKey } from "@tanstack/react-query";

import { readRules, toKnownQuery } from "@codebase/presentation";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type {
  ViewLink,
  ViewSearch,
} from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The key of every attribute there is: each field and each of its values. */
export function listAttributeKeys(
  valuedAttributes: readonly Readonly<{
    id: string;
    isDerived: boolean;
    values: readonly Readonly<{ id: string }>[];
  }>[],
): ReadonlySet<string> {
  const keys = new Set<string>();

  for (const { id, isDerived, values } of valuedAttributes) {
    if (isDerived) continue;

    keys.add(id);

    for (const value of values) keys.add(value.id);
  }

  return keys;
}

/**
 * Each view naming only attributes the database has, as the API refuses others; one matching nothing is left out.
 */
export function listKnownViews(
  valuedAttributes: Parameters<typeof listAttributeKeys>[0],
): ViewLink[] {
  const known = listAttributeKeys(valuedAttributes);
  const views: ViewLink[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of VIEWS) {
    const search = toKnownQuery(view.search, known);

    if (search !== undefined) views.push({ ...view, search });
  }

  return views;
}

/**
 * What the database has of the view a link holds; none where it holds none, or has all of it.
 */
export function toKnownView(
  search: Readonly<ViewSearch>,
  valuedAttributes: Parameters<typeof listAttributeKeys>[0],
): undefined | ViewSearch {
  const held = hashView(search);
  const views = new Map<string, ViewSearch>();

  // A loop rather than a callback keeps the call stack shallow.
  for (const offered of VIEWS) {
    views.set(hashView(offered.search), offered.search);
  }

  const view = views.get(held);

  if (view === undefined) return undefined;

  const known = toKnownQuery(view, listAttributeKeys(valuedAttributes)) ?? {};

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

  return hashKey([rules, grouping?.facets ?? [], sorting?.facets ?? []]);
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
