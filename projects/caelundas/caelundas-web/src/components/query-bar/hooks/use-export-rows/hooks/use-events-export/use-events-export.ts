import { strToU8, Zip, ZipDeflate } from "fflate";
import { useCallback } from "react";

import { calendarEventsOptions } from "../../../../../calendar-frame/events-api.utilities";
import { toCalendarEventsInput } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { addCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import { useEventFiles } from "./hooks/use-event-files/use-event-files";
import { EXPORT_TYPES } from "./hooks/use-event-files/use-event-files.constants";
import {
  EXPORT_FILE_SIZE,
  EXPORT_READS,
  SAVED_FILE_MILLISECONDS,
} from "./use-events-export.constants";

import type {
  EventPageRead,
  EventsReadQuery,
} from "../../../../../calendar-frame/events-api.types";
import type { ExportFormat } from "./hooks/use-event-files/use-event-files.types";
import type {
  EventParts,
  UseEventsExportResult,
} from "./use-events-export.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Saves a query's events in the browser: one file, or a ZIP of numbered files when there are too many for one.
 */
export function useEventsExport(): UseEventsExportResult {
  // 🪝 Hooks
  const { getZonedMidnight } = useCalendarDays();
  const { toEventFile } = useEventFiles();

  // 🏗 Setup
  const exportEvents = useCallback<UseEventsExportResult["exportEvents"]>(
    async (client, { fields, format, onProgress, query }) => {
      const [firstDay, lastDay] = query.days;
      const first = await readPage(client, query, 1);
      const { count, total } = first.page;
      const [{ timezone } = { timezone: "UTC" }] = first.events;
      const options = {
        createdAt: new Date(),
        fields,
        format,
        span: {
          end: getZonedMidnight(addCalendarDays(lastDay, 1), timezone),
          start: getZonedMidnight(firstDay, timezone),
        },
      };
      const parts: EventParts = {
        count,
        name: `caelundas_${firstDay}_${lastDay}`,
        onProgress,
        pages: readPages(client, query, first),
        toFile: (events) => toEventFile(events, options),
      };

      if (count > 1) {
        saveFile(`${parts.name}_${format}.zip`, await packFiles(parts, format));
      } else if (total > 0) {
        saveFile(
          `${parts.name}.${format}`,
          new Blob([parts.toFile(first.events)], {
            type: EXPORT_TYPES[format],
          }),
        );
      }

      return total;
    },
    [getZonedMidnight, toEventFile],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { exportEvents };
}

// 🔏 Private Functions

/** Packs a file for each page into one ZIP as the page arrives, so a year's events are never all held at once. */
async function packFiles(
  { count, name, onProgress, pages, toFile }: Readonly<EventParts>,
  format: ExportFormat,
): Promise<Blob> {
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;

    chunks.push(new Uint8Array(chunk));
  });
  let done = 0;

  for await (const { events } of pages) {
    done += 1;

    const place = String(done).padStart(String(count).length, "0");
    const file = new ZipDeflate(
      `${name}_${place}-of-${String(count)}.${format}`,
    );

    zip.add(file);
    file.push(strToU8(toFile(events)), true);
    onProgress(done, count);
  }

  zip.end();

  return new Blob(chunks, { type: "application/zip" });
}

/** One file's events, not kept once read, as a year's are many megabytes. */
async function readPage(
  client: QueryClient,
  query: EventsReadQuery,
  page: number,
): Promise<EventPageRead> {
  const { eventPage } = await client.query({
    ...calendarEventsOptions(
      toCalendarEventsInput({
        ...query,
        pagination: { page, size: EXPORT_FILE_SIZE },
      }),
    ),
    gcTime: 0,
  });

  if (!eventPage) {
    throw new Error("Missing eventPage in calendarEvents response.");
  }

  return eventPage;
}

/** Every page in order, a few read at a time. */
async function* readPages(
  client: QueryClient,
  query: EventsReadQuery,
  first: EventPageRead,
): AsyncGenerator<EventPageRead> {
  yield first;

  for (let start = 2; start <= first.page.count; start += EXPORT_READS) {
    const length = Math.min(EXPORT_READS, first.page.count - start + 1);

    yield* await Promise.all(
      Array.from({ length }, async (_, index) =>
        readPage(client, query, start + index),
      ),
    );
  }
}

/** Hands a file to the browser's downloads. */
function saveFile(name: string, file: Blob): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.download = name;
  link.href = url;
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, SAVED_FILE_MILLISECONDS);
}
