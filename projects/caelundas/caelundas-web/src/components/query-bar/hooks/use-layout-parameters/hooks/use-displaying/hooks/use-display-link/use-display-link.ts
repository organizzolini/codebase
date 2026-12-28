import { useCallback } from "react";

import { expandGrouping, useStatedQuery } from "@codebase/presentation";

import {
  ALL_DAY_SLUGS,
  DISPLAY_SLUGS,
  OFFERED_DISPLAYS,
} from "../../../../../../query-string.constants";
import { defaultDisplay } from "../../../../../../query-string.utilities";
import { toLayoutAttributes } from "../../../../../use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { isComparable } from "../../../../../use-group-query/event-group-layouts.utilities";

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
  const { toTickedDisplay } = useStatedQuery();

  // 🏗 Setup

  // 💪 Handlers
  // What the layout hides stays, and an untouched display keeps its spelling.
  const toDisplaySearch = useCallback<UseDisplayLinkResult["toDisplaySearch"]>(
    (previous, display, { attributes, layout }) => {
      const grouping = expandGrouping(
        toLayoutAttributes(attributes, { layout }),
        previous.grouping,
      );
      const shown = toShownDisplay(previous, layout, grouping);

      if (isSame(display, shown)) return previous.display;

      return toDisplayValue(
        toTickedDisplay({
          exclusive: ALL_DAY_SLUGS,
          linked: previous.display ?? defaultDisplay(),
          shown,
          ticked: toKnownSlugs(display),
        }),
      );
    },
    [toTickedDisplay],
  );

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

/** A `display` as the link writes it: none for the default. */
function toDisplayValue(display: DisplaySlug[]): DisplaySlug[] | undefined {
  return isSame(display, defaultDisplay()) ? undefined : display;
}

/** The names that are display options. */
function toKnownSlugs(names: readonly string[]): DisplaySlug[] {
  return names.flatMap(
    (name) => DISPLAY_SLUGS.find((known) => known === name) ?? [],
  );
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
