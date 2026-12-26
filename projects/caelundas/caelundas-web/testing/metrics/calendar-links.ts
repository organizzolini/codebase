import { dateParameter } from "../event-filters";

import type { LevelsGrouping } from "../../src/components/calendar-frame/events-api.types";
import type { LayoutName } from "../../src/components/query-bar/hooks/use-layout-parameters/layout-names.types";

/** What a grouped link holds beyond its layout. */
export interface LevelsLinkOptions {
  extra?: string;
  grouping?: LevelsGrouping;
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
  const grouping = encodeURIComponent(
    JSON.stringify(options.grouping ?? { levels: ["year", "month"] }),
  );
  const open =
    options.open === undefined
      ? ""
      : `&open=${encodeURIComponent(JSON.stringify(options.open))}`;
  const metrics =
    options.metrics === undefined
      ? ""
      : `&selecting=${encodeURIComponent(JSON.stringify({ attributes: [], metrics: options.metrics }))}`;

  return `/?layout=${layout}&${dateParameter("2026-03-01", "2026-03-30")}&grouping=${grouping}${open}${metrics}${options.extra ?? ""}`;
}
