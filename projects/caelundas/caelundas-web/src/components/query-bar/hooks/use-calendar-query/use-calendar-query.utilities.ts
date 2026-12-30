import { toKnownQuery } from "@codebase/presentation";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type { ViewLink } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";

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

// 🔏 Private Functions
