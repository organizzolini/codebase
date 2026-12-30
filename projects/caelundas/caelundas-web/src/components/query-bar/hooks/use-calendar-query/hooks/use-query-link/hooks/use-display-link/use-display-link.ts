import { expandGrouping } from "@codebase/presentation";

import {
  DISPLAY_SLUGS,
  OFFERED_DISPLAYS,
} from "../../../../../../query-string.constants";
import { defaultDisplay } from "../../../../../../query-string.utilities";
import { toLayoutAttributes } from "../../../../../use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { isComparable } from "../../../../../use-group-query/event-group-layouts.utilities";

import type { AttributeFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../../../use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "../../../../../use-layout-parameters/use-layout-parameters.types";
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
  return { toDisplaySearch, toShownDisplay };
}

// 🔏 Private Functions

/** Whether two lists hold the same names in the same places. */
function isSame(left: readonly string[], right: readonly string[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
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
  const next = linked.filter((slug) => !shown.includes(slug));

  // A loop rather than a callback keeps the call stacks shallow.
  for (const name of display) {
    const slug = DISPLAY_SLUGS.find((known) => known === name);

    if (slug !== undefined) next.push(slug);
  }

  return toDisplayValue(next);
}
