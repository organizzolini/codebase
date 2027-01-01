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
 * Each view naming only attributes the database has, as the API refuses others, and each required filter; one matching nothing is left out.
 */
export function listKnownViews(
  valuedAttributes: Parameters<typeof listAttributeKeys>[0],
  attributes: readonly RequiredFilter[],
): ViewLink[] {
  const known = listAttributeKeys(valuedAttributes);
  const views: ViewLink[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of VIEWS) {
    const search = toKnownQuery(view.search, known);

    if (search === undefined) continue;

    const rules = listRules(search);

    views.push({
      ...view,
      search: {
        ...search,
        filtering: {
          rules: [...listMissingRules(rules, attributes), ...rules],
        },
      },
    });
  }

  return views;
}

/**
 * What a link is to hold: its view's known parts and each required filter's default; none where it holds both.
 */
export function toCompleteLink(
  search: Readonly<ViewSearch>,
  valuedAttributes: Parameters<typeof listAttributeKeys>[0],
  attributes: readonly RequiredFilter[],
): undefined | ViewSearch {
  const held = hashView(search);
  const views = new Map<string, ViewSearch>();

  // A loop rather than a callback keeps the call stack shallow.
  for (const offered of VIEWS) {
    views.set(hashView(offered.search), offered.search);
  }

  const view = views.get(held);
  const present =
    view && (toKnownQuery(view, listAttributeKeys(valuedAttributes)) ?? {});
  const kept = listRules(present ?? search);
  const missing = listMissingRules(kept, attributes);
  const filtering = { rules: [...missing, ...kept] };

  // A link that is no view keeps all but what it lacks.
  if (present === undefined) {
    return missing.length > 0 ? { filtering } : undefined;
  }

  const known = { ...present, filtering };

  if (hashView(known) === held) return undefined;

  return {
    filtering: toShownFilter(search, known),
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

  // A grouping of no facets leaves days whole, where none written is the default.
  return hashKey([rules, grouping?.facets ?? null, sorting?.facets ?? []]);
}

/** The rules a link or a view holds. */
function listRules({ filtering }: ViewSearch): readonly QueryFilterRule[] {
  return filtering?.rules ?? [];
}

/** The days a link shows, which are no part of its view, then a view's rules; none where there are neither. */
function toShownFilter(
  search: ViewSearch,
  view: ViewSearch,
): ViewSearch["filtering"] {
  const shown = listRules(search);
  const narrowing = new Set(readRules(search.filtering?.rules));
  const rules = [
    ...shown.filter((rule) => !narrowing.has(rule)),
    ...listRules(view),
  ];

  return rules.length > 0 ? { rules } : undefined;
}
