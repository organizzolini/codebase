import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type { LevelsGrouping } from "../../../calendar-frame/events-api.types";
import type { ViewLink } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { QueryFilterRule } from "@codebase/presentation";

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
 * Each view naming only attributes the database has, as the API refuses others; one matching nothing is left out.
 */
export function listKnownViews(
  facets: Parameters<typeof listAttributeKeys>[0],
): ViewLink[] {
  const known = listAttributeKeys(facets);
  const views: ViewLink[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of VIEWS) {
    const { filtering, grouping, sorting } = view.search;
    const rules = toKnownRules(filtering?.rules ?? [], known);

    if (rules === undefined) continue;

    const sorts = sorting?.levels.filter(({ field }) => known.has(field)) ?? [];

    views.push({
      ...view,
      search: {
        filtering: { rules },
        grouping: toKnownGrouping(grouping, known),
        sorting: sorts.length === 0 ? undefined : { levels: sorts },
      },
    });
  }

  return views;
}

// 🔏 Private Functions

/** A grouping's levels naming only known attributes; none when none is left. */
function toKnownGrouping(
  grouping: LevelsGrouping | undefined,
  known: ReadonlySet<string>,
): LevelsGrouping | undefined {
  const levels: string[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const level of grouping?.levels ?? []) {
    if (known.has(level)) levels.push(level);
  }

  return levels.length === 0 ? undefined : { levels };
}

/** A view's rules naming only known attributes; none when nothing could meet them. */
function toKnownRules(
  rules: readonly QueryFilterRule[],
  known: ReadonlySet<string>,
): QueryFilterRule[] | undefined {
  const kept: QueryFilterRule[] = [];

  for (const rule of rules) {
    const values: string[] = [];

    for (const value of rule.values) {
      if (known.has(value)) values.push(value);
    }

    if (known.has(rule.field) && values.length > 0) {
      kept.push({ ...rule, values });
    } else if (rule.negated !== true) {
      return undefined;
    }
  }

  return kept;
}
