import type { UseChartListOptions } from "./use-chart-list.types";

// 🌎 Public Functions

/**
 * Where the reads stand: loaded, failed with nothing to draw, and the zone values are written in.
 */
export function readChartsState(
  options: Readonly<
    Pick<UseChartListOptions, "grouped" | "levels"> & {
      read: Pick<UseChartListOptions["read"], "data" | "status">;
      timeZone: string;
    }
  >,
): {
  isLoaded: boolean;
  status: "error" | "loading" | "ready";
  timeZone: string;
} {
  const { grouped, levels, read } = options;
  const { hasLoaded } = grouped;

  return {
    isLoaded: read.data !== undefined && (hasLoaded || !levels.isLoading),
    status: levels.error !== null && !hasLoaded ? "error" : read.status,
    timeZone: read.data?.timezone ?? options.timeZone,
  };
}

// 🔏 Private Functions
