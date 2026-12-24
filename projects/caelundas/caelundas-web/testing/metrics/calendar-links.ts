import { dateParameter } from "../event-filters";

import type { EventGrouping } from "../../src/components/calendar-frame/events-api.types";
import type { LayoutName } from "../../src/components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

/** What a grouped link holds beyond its layout. */
export interface LevelsLinkOptions {
  extra?: string;
  group?: EventGrouping;
  metrics?: readonly string[];
  open?: readonly string[];
}

/**
 * A link to a layout over March 2026, grouped by year then month unless the test names its levels.
 */
export function createLevelsLink(
  layout: LayoutName,
  options: Readonly<LevelsLinkOptions> = {},
): string {
  const group = encodeURIComponent(
    JSON.stringify(options.group ?? [["year"], ["month"]]),
  );
  const open =
    options.open === undefined
      ? ""
      : `&open=${encodeURIComponent(JSON.stringify(options.open))}`;
  const metrics =
    options.metrics === undefined
      ? ""
      : `&select=${encodeURIComponent(JSON.stringify(options.metrics))}`;

  return `/?layout=${layout}&${dateParameter("2026-03-01", "2026-03-30")}&group=${group}${open}${metrics}${options.extra ?? ""}`;
}
