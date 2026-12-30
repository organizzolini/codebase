import {
  DATED_LAYOUTS,
  PERIODS_BY_SLUG,
  RECURRING_PERIODS,
} from "./event-groups.constants";

import type { LayoutName } from "../use-layout-parameters/layout-names.types";

// 🌎 Public Functions

/** The first facet a layout cannot group by; none without one. */
export function findUnofferedPeriod(
  facets: readonly string[] | undefined,
  layout: LayoutName | undefined,
): string | undefined {
  if (layout === undefined) {
    return undefined;
  }

  // A loop rather than a callback keeps the call stacks shallow.
  for (const slug of facets ?? []) {
    if (!isOfferedGroup(slug, layout)) return slug;
  }

  return undefined;
}

/**
 * Whether the period before has the same groups as this one: no facet divides the period by a date that varies within it.
 */
export function isComparable(facets: readonly string[]): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const slug of facets) {
    const period = PERIODS_BY_SLUG.get(slug);

    if (period !== undefined && !RECURRING_PERIODS.has(period)) {
      return false;
    }
  }

  return true;
}

/**
 * Whether the link compares, and the grouping leaves a period before with the same groups to compare with.
 */
export function isComparing(
  compare: boolean | undefined,
  facets: readonly string[],
): boolean {
  return compare === true && isComparable(facets);
}

/** Whether a link's `display` compares, as `isComparing` allows. */
export function isLinkComparing(
  display: readonly string[] = [],
  facets: readonly string[],
): boolean {
  return display.includes("compare") && isComparable(facets);
}

/**
 * Whether the layout offers a slug as a group: every attribute, and the date groups it does not divide by.
 */
export function isOfferedGroup(slug: string, layout: LayoutName): boolean {
  const period = PERIODS_BY_SLUG.get(slug);

  if (period === undefined) {
    return true;
  }

  if (layout === "timeline") {
    return RECURRING_PERIODS.has(period);
  }

  return !DATED_LAYOUTS.has(layout);
}

// 🔏 Private Functions
