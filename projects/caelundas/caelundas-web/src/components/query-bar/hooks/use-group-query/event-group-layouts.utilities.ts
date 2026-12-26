import {
  DATED_LAYOUTS,
  PERIODS_BY_SLUG,
  RECURRING_PERIODS,
} from "./event-groups.constants";

import type { LevelsGrouping } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { EventGroupField } from "./event-groups.types";

// 🌎 Public Functions

/** The first level a layout cannot group by; none without one. */
export function findUnofferedPeriod(
  levels: readonly string[] | undefined,
  layout: LayoutName | undefined,
): string | undefined {
  if (layout === undefined) {
    return undefined;
  }

  // A loop rather than a callback keeps the call stacks shallow.
  for (const slug of levels ?? []) {
    if (!isOfferedGroup(slug, layout)) return slug;
  }

  return undefined;
}

/**
 * Whether the period before has the same groups as this one: no level divides the period by a date that varies within it.
 */
export function isComparable(levels: readonly string[]): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const slug of levels) {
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
  levels: readonly string[],
): boolean {
  return compare === true && isComparable(levels);
}

/** Whether a slug names a field or one of its attributes. */
export function isFieldSlug(
  field: Readonly<EventGroupField>,
  slug: string,
): boolean {
  return field.id === slug || field.values.some((value) => value.id === slug);
}

/** Whether a link's `display` compares, as `isComparing` allows. */
export function isLinkComparing(
  display: readonly string[] = [],
  levels: readonly string[],
): boolean {
  return display.includes("compare") && isComparable(levels);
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

/** What each level's headings are: the chosen keys, or the level's own slug for all of them. */
export function listLevelKeys({
  filters = [],
  levels,
}: LevelsGrouping): string[][] {
  const keys: string[][] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of levels) {
    const chosen: string[] = [];

    for (const filter of filters) {
      if (filter.startsWith(`${level}/`)) {
        chosen.push(filter.slice(level.length + 1));
      }
    }

    keys.push(chosen.length === 0 ? [level] : chosen);
  }

  return keys;
}

/** The grouping without the date groups a layout cannot draw; none when nothing is left. */
export function toOfferedGrouping(
  { filters = [], levels }: LevelsGrouping,
  layout: LayoutName,
): LevelsGrouping | undefined {
  const offered: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const slug of levels) {
    if (isOfferedGroup(slug, layout)) offered.push(slug);
  }

  const kept = filters.filter((filter) =>
    offered.includes(filter.slice(0, filter.indexOf("/"))),
  );

  return offered.length === 0
    ? undefined
    : { ...(kept.length === 0 ? {} : { filters: kept }), levels: offered };
}

// 🔏 Private Functions
