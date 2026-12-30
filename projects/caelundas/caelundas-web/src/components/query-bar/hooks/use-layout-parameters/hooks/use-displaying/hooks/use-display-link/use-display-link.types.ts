import type { AttributeFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { FacetsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { AllDayMode } from "../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { LayoutName } from "../../../../layout-names.types";
import type { DisplaySlug } from "../../../../use-layout-parameters.types";
import type { CalendarSearch } from "../../../use-layout-query/calendar-search.types";
import type { UseStatedQueryResult } from "@codebase/presentation";

// 🏷️ Types

/** What a change of display is read against, and its writer. */
export interface DisplayContext {
  attributes: readonly AttributeFieldsFragment[];
  layout: LayoutName;
  toTickedDisplay: UseStatedQueryResult["toTickedDisplay"];
}

/**
 * What the display link gives.
 */
export interface UseDisplayLinkResult {
  /** The link's `display` with the all-day row in a state. */
  toAllDayDisplay: (
    display: DisplaySlug[] | undefined,
    mode: AllDayMode,
  ) => DisplaySlug[] | undefined;
  /** The link's `display` after the strip's change. */
  toDisplaySearch: (
    previous: Readonly<CalendarSearch>,
    display: readonly string[],
    context: DisplayContext,
  ) => DisplaySlug[] | undefined;
  /** What the link ticks of what the layout offers. */
  toShownDisplay: (
    search: Readonly<CalendarSearch>,
    layout: LayoutName,
    grouping: FacetsGrouping | undefined,
  ) => DisplaySlug[];
}
