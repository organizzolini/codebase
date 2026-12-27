import { expandGrouping } from "@codebase/presentation";

import {
  ALL_DAY_SLUGS,
  DISPLAY_SLUGS,
  OFFERED_DISPLAYS,
} from "../../../../../../query-string.constants";
import { defaultDisplay } from "../../../../../../query-string.utilities";
import { toLayoutAttributes } from "../../../../../use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { isComparable } from "../../../../../use-group-query/event-group-layouts.utilities";

import type { AttributeFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { AllDayMode } from "../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { LayoutName } from "../../../../layout-names.types";
import type { DisplaySlug } from "../../../../use-layout-parameters.types";
import type { CalendarSearch } from "../../../use-layout-query/calendar-search.types";
import type { UseDisplayLinkResult } from "./use-display-link.types";

// 🧩 Hook

/**
 * Reads and writes the link's `display`.
 */
export function useDisplayLink(): UseDisplayLinkResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toAllDayDisplay, toDisplaySearch, toShownDisplay };
}

// 🔏 Private Functions

/** Whether two lists hold the same names in the same places. */
function isSame(left: readonly string[], right: readonly string[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/** The link's `display` with the all-day row in a state; the groups' one is none. */
function toAllDayDisplay(
  display: readonly DisplaySlug[] = defaultDisplay(),
  mode: AllDayMode,
): DisplaySlug[] | undefined {
  const next = display.filter((slug) => !ALL_DAY_SLUGS.has(slug));

  if (mode !== "grouped") next.push(`all-day-${mode}`);

  return toDisplayValue(next);
}

/** The link's `display` after the strip's change; what the layout hides stays. */
function toDisplaySearch(
  previous: Readonly<CalendarSearch>,
  display: readonly string[],
  {
    attributes,
    layout,
  }: Readonly<{
    attributes: readonly AttributeFieldsFragment[];
    layout: LayoutName;
  }>,
): DisplaySlug[] | undefined {
  const grouping = expandGrouping(
    toLayoutAttributes(attributes, { layout }),
    previous.grouping,
  );
  const shown = toShownDisplay(previous, layout, grouping);

  return isSame(display, shown)
    ? previous.display
    : toTickedDisplay(previous.display, display, shown);
}

/** A `display` as the link writes it: none for the default. */
function toDisplayValue(display: DisplaySlug[]): DisplaySlug[] | undefined {
  return isSame(display, defaultDisplay()) ? undefined : display;
}

/** What the link ticks of what the layout offers; grouped by dates, nothing compares. */
function toShownDisplay(
  search: Readonly<CalendarSearch>,
  layout: LayoutName,
  grouping: LevelsGrouping | undefined,
): DisplaySlug[] {
  const offered = OFFERED_DISPLAYS[layout];
  const comparable = isComparable(grouping?.levels ?? []);

  return (search.display ?? defaultDisplay()).filter(
    (slug) => offered.includes(slug) && (slug !== "compare" || comparable),
  );
}

/** The link's `display` with the strip's ticks among what is shown. */
function toTickedDisplay(
  linked: CalendarSearch["display"] = defaultDisplay(),
  display: readonly string[],
  shown: readonly DisplaySlug[],
): DisplaySlug[] | undefined {
  const shownNames: readonly string[] = shown;
  // A newly ticked all-day state clears the other.
  const isAllDayTicked = display.some(
    (slug) => ALL_DAY_SLUGS.has(slug) && !shownNames.includes(slug),
  );
  const next: DisplaySlug[] = linked.filter(
    (slug) =>
      !shown.includes(slug) && !(isAllDayTicked && ALL_DAY_SLUGS.has(slug)),
  );

  // A loop rather than a callback keeps the call stacks shallow.
  for (const name of display) {
    const slug = DISPLAY_SLUGS.find((known) => known === name);

    if (slug === undefined) continue;

    const isReplaced =
      isAllDayTicked && ALL_DAY_SLUGS.has(slug) && shown.includes(slug);

    if (!isReplaced) next.push(slug);
  }

  return toDisplayValue(next);
}
