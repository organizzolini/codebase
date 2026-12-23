import {
  DATED_LAYOUTS,
  DERIVED_GROUPS_BY_ID,
  MAXIMUM_GROUP_LEVELS,
  RECURRING_PERIODS,
} from "./event-groups.constants";

import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🌎 Public Functions

/**
 * Whether the period before has the same groups as this one: no level divides the period by a date that varies within it.
 */
export function isComparable(group: readonly EventGroupLevelInput[]): boolean {
  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of group) {
    const date = DERIVED_GROUPS_BY_ID.get(level.field);

    if (date !== undefined && !RECURRING_PERIODS.has(date.period)) {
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
  group: readonly EventGroupLevelInput[],
): boolean {
  return compare === true && isComparable(group);
}

/** Whether a link's `display` compares, as `isComparing` allows. */
export function isLinkComparing(
  display: readonly string[] = [],
  group: readonly EventGroupLevelInput[],
): boolean {
  return display.includes("compare") && isComparable(group);
}

/**
 * Whether the layout offers a field as a group: every tag, and the date groups it does not divide by.
 */
export function isOfferedGroup(field: string, layout: LayoutName): boolean {
  const date = DERIVED_GROUPS_BY_ID.get(field);

  if (date === undefined) {
    return true;
  }

  if (layout === "timeline") {
    return date.edge !== "during" && RECURRING_PERIODS.has(date.period);
  }

  return !DATED_LAYOUTS.has(layout);
}

/**
 * Puts the layout's unused levels back where they were, dropping them first past three levels.
 */
export function mergeDormantGroups(
  next: readonly EventGroupLevelInput[],
  previous: readonly EventGroupLevelInput[],
  layout: LayoutName,
): EventGroupLevelInput[] {
  const merged: EventGroupLevelInput[] = [...next];
  const dormant: EventGroupLevelInput[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const [index, level] of previous.entries()) {
    if (!isOfferedGroup(level.field, layout)) {
      merged.splice(Math.min(index, merged.length), 0, level);
      dormant.push(level);
    }
  }

  for (const level of dormant.toReversed()) {
    if (merged.length <= MAXIMUM_GROUP_LEVELS) {
      break;
    }

    merged.splice(merged.indexOf(level), 1);
  }

  return merged;
}

/**
 * The levels the layout offers, in order.
 */
export function pickOfferedGroups(
  group: readonly EventGroupLevelInput[],
  layout: LayoutName,
): EventGroupLevelInput[] {
  const offered: EventGroupLevelInput[] = [];

  for (const level of group) {
    if (isOfferedGroup(level.field, layout)) {
      offered.push(level);
    }
  }

  return offered;
}

// 🔏 Private Functions
