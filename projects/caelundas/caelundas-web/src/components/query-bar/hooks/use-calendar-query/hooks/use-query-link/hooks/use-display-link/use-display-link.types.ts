import type { AttributeFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../../../use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "../../../../../use-layout-parameters/use-layout-parameters.types";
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
    grouping: LevelsGrouping | undefined,
  ) => DisplaySlug[];
}
