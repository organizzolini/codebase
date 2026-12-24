import {
  DATED_LAYOUTS,
  DERIVED_GROUPS_BY_ID,
  RECURRING_PERIODS,
} from "./event-groups.constants";

import type { EventGrouping } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  DerivedGroupDefinition,
  EventGroupField,
} from "./event-groups.types";

// 🌎 Public Functions

/**
 * The date group a slug names, by its facet id or the API's underscored slug.
 */
export function findDerivedGroup(
  slug: string,
): DerivedGroupDefinition | undefined {
  return DERIVED_GROUPS_BY_ID.get(slug.replace("_", "-"));
}

/** The first slug of a grouping the layout cannot group by; none without one. */
export function findUnofferedPeriod(
  group: EventGrouping | undefined,
  layout: LayoutName | undefined,
): string | undefined {
  if (layout === undefined) {
    return undefined;
  }

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of group ?? []) {
    for (const slug of level) {
      if (!isOfferedGroup(slug, layout)) return slug;
    }
  }

  return undefined;
}

/**
 * Whether the period before has the same groups as this one: no level divides the period by a date that varies within it.
 */
export function isComparable(group: EventGrouping): boolean {
  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of group) {
    for (const slug of level) {
      const date = findDerivedGroup(slug);

      if (date !== undefined && !RECURRING_PERIODS.has(date.period)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Whether the link compares, and the grouping leaves a period before with the same groups to compare with.
 */
export function isComparing(
  compare: boolean | undefined,
  group: EventGrouping,
): boolean {
  return compare === true && isComparable(group);
}

/** Whether a slug names a field, its date group, or one of its tags. */
export function isFieldSlug(
  field: Readonly<EventGroupField>,
  slug: string,
): boolean {
  return (
    field.id === slug ||
    field.id === findDerivedGroup(slug)?.id ||
    field.values.some((value) => value.id === slug)
  );
}

/** Whether a link's `display` compares, as `isComparing` allows. */
export function isLinkComparing(
  display: readonly string[] = [],
  group: EventGrouping,
): boolean {
  return display.includes("compare") && isComparable(group);
}

/**
 * Whether the layout offers a slug as a group: every tag, and the date groups it does not divide by.
 */
export function isOfferedGroup(slug: string, layout: LayoutName): boolean {
  const date = DERIVED_GROUPS_BY_ID.get(slug.replace("_", "-"));

  if (date === undefined) {
    return true;
  }

  if (layout === "timeline") {
    return date.edge !== "during" && RECURRING_PERIODS.has(date.period);
  }

  return !DATED_LAYOUTS.has(layout);
}

/** The grouping without the date groups a layout cannot draw, emptied levels going. */
export function toOfferedGrouping(
  group: EventGrouping,
  layout: LayoutName,
): string[][] {
  const offered: string[][] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of group) {
    const kept: string[] = [];

    for (const slug of level) {
      if (isOfferedGroup(slug, layout)) kept.push(slug);
    }

    if (kept.length > 0) offered.push(kept);
  }

  return offered;
}

// 🔏 Private Functions
