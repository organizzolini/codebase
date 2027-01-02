import { useQueryClient } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { createElement, useState } from "react";

import { expandSorting, readDates } from "@codebase/presentation";

import { toEventFilterInput } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { useCalendarDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { dropMetricSorts } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { MAXIMUM_SORTED_ATTRIBUTES } from "../../query-string.constants";
import { toLayoutAttributes } from "../use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";

import { useEventsExport } from "./hooks/use-events-export/use-events-export";
import { EXPORT_FORMATS, EXPORT_NOTES } from "./use-export-rows.constants";

import type { ExportFormat } from "./hooks/use-events-export/hooks/use-event-files/use-event-files.types";
import type {
  ExportProgress,
  UseExportRowsProperties,
  UseExportRowsResult,
} from "./use-export-rows.types";

// 🧩 Hook

/**
 * Gives the Settings strip's export row: beneath it a row per format, each saving every event of the days and filters shown.
 */
export function useExportRows(
  properties: Readonly<UseExportRowsProperties>,
): UseExportRowsResult {
  const { attributes, isUnread, layout, value, valuedAttributes } = properties;

  // 🪝 Hooks
  const client = useQueryClient();
  const { catalog } = useMetricCatalog();
  const { formatCalendarDate, periodDates, snapDates } = useCalendarDays();
  const { exportEvents } = useEventsExport();
  // The strips' state leaves the days out.
  const dates = useSearch({
    from: "/",
    select: ({ filtering }) => readDates(filtering?.rules),
    structuralSharing: true,
  });
  const [progress, setProgress] = useState<ExportProgress>({ kind: "idle" });

  // 🏗 Setup
  const isRunning = progress.kind === "running";
  const status = isRunning
    ? `Reading part ${String(Math.min(progress.done + 1, progress.total))} of ${String(progress.total)}…`
    : EXPORT_NOTES[progress.kind];
  const pressed = progress.kind === "idle" ? undefined : progress.format;

  // 💪 Handlers
  const save = async (format: ExportFormat): Promise<void> => {
    const { timeZone } = new Intl.DateTimeFormat().resolvedOptions();
    const sort = expandSorting(
      toLayoutAttributes(attributes, {
        columns: value.selecting?.attributes,
        layout,
      }),
      value.sorting,
      MAXIMUM_SORTED_ATTRIBUTES,
    )?.facets;

    setProgress({ done: 0, format, kind: "running", total: 1 });

    try {
      const count = await exportEvents(client, {
        // A date's groups are of its start and end, which have columns of their own.
        fields: valuedAttributes
          .filter(({ isDerived }) => !isDerived)
          .map(({ name }) => name),
        format,
        onProgress: (done, total) => {
          setProgress({ done, format, kind: "running", total });
        },
        query: {
          days: dates
            ? snapDates(layout, dates)
            : periodDates(layout, formatCalendarDate(new Date(), timeZone)),
          filter: toEventFilterInput(value.filtering?.rules),
          sort: dropMetricSorts(catalog, sort ?? []),
        },
      });

      setProgress(count === 0 ? { format, kind: "empty" } : { kind: "idle" });
    } catch {
      setProgress({ format, kind: "failed" });
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    items: [
      {
        children: EXPORT_FORMATS.map(({ format, label, note }) => ({
          disabled: isUnread || isRunning,
          // A search lists the formats without the row above them.
          keywords: ["Export events", "Download"],
          label,
          // A search, or a reopened menu, may show only one of the two rows.
          note: format === pressed ? status : note,
          onPress: () => {
            void save(format);
          },
          value: `export:${format}`,
        })),
        icon: createElement(Download, { "aria-hidden": "true" }),
        label: "Export events",
        note: status,
        value: "export:events",
      },
    ],
  };
}

// 🔏 Private Functions
