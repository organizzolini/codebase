import type { EventGroupLevelInput } from "../../src/components/layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { LayoutName } from "../../src/components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

/** What a grouped link holds beyond its layout. */
export interface LevelsLinkOptions {
  extra?: string;
  group?: readonly EventGroupLevelInput[];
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
    JSON.stringify(options.group ?? [{ field: "year" }, { field: "month" }]),
  );
  const open =
    options.open === undefined
      ? ""
      : `&open=${encodeURIComponent(JSON.stringify(options.open))}`;
  const metrics =
    options.metrics === undefined
      ? ""
      : `&select.metrics=${encodeURIComponent(JSON.stringify(options.metrics))}`;

  return `/?layout=${layout}&layout.date=2026-03-01&layout.end=2026-03-30&group=${group}${open}${metrics}${options.extra ?? ""}`;
}
