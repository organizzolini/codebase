import { expandGrouping } from "@codebase/presentation";

import {
  DISPLAY_SLUGS,
  OFFERED_DISPLAYS,
} from "../../../../../../query-string.constants";
import { defaultDisplay } from "../../../../../../query-string.utilities";
import { toLayoutAttributes } from "../../../../../use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { isComparable } from "../../../../../use-group-query/event-group-layouts.utilities";

import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../../../use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "../../../../../use-layout-parameters/use-layout-parameters.types";
import type {
  DisplayContext,
  UseDisplayLinkResult,
} from "./use-display-link.types";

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
  { attributes, layout, toTickedDisplay }: DisplayContext,
): DisplaySlug[] | undefined {
  const grouping = expandGrouping(
    toLayoutAttributes(attributes, { layout }),
    previous.grouping,
  );
  const shown = toShownDisplay(previous, layout, grouping);

  if (isSame(display, shown)) return previous.display;

  return toDisplayValue(
    toTickedDisplay({
      exclusive: new Set<DisplaySlug>(),
      linked: previous.display ?? defaultDisplay(),
      shown,
      ticked: toKnownSlugs(display),
    }),
  );
}

/** A `display` as the link writes it: none for the default. */
function toDisplayValue(display: DisplaySlug[]): DisplaySlug[] | undefined {
  return isSame(display, defaultDisplay()) ? undefined : display;
}

/** The names that are display options. */
function toKnownSlugs(names: readonly string[]): DisplaySlug[] {
  const slugs: DisplaySlug[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const name of names) {
    for (const slug of DISPLAY_SLUGS) if (slug === name) slugs.push(slug);
  }

  return slugs;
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
