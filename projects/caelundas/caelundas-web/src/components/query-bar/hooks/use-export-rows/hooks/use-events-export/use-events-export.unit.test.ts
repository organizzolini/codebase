import { renderHook } from "@testing-library/react";
import { strFromU8, unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { FIXTURE_EVENTS } from "../../../../../../../testing/calendar/calendar-fixture";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";

import { useEventsExport } from "./use-events-export";

import type { EventsExport } from "./use-events-export.types";

/** What the browser was handed: each file's name and content. */
const saved: { file: Blob; name: string }[] = [];

/** As many events as asked, all on the same day. */
function createEvents(count: number): typeof FIXTURE_EVENTS {
  return FIXTURE_EVENTS.slice(0, 1).flatMap((event) =>
    Array.from({ length: count }, (_, index) => ({
      ...event,
      end: "2026-03-04T11:00:00.000Z",
      id: `event-${String(index)}`,
      name: `Event ${String(index).padStart(5, "0")}`,
      start: "2026-03-04T10:00:00.000Z",
    })),
  );
}

/** Exports March 2026. */
async function exportMarch(
  change: Partial<EventsExport> = {},
): Promise<number> {
  const { exportEvents } = renderHook(() => useEventsExport()).result.current;

  return exportEvents(createTestQueryClient(), {
    fields: [],
    format: "json",
    onProgress: () => {},
    query: { days: ["2026-03-01", "2026-03-31"] },
    ...change,
  });
}

/** The content of the only file saved. */
function readSaved(): Blob {
  const [only] = saved;

  if (!only || saved.length > 1) throw new Error("Expected one saved file.");

  return only.file;
}

describe(useEventsExport, () => {
  beforeEach(() => {
    const files = new Map<string, Blob>();

    saved.length = 0;
    // The test browser has no addresses for files, and follows no download.
    vi.stubGlobal(
      "URL",
      Object.assign(class extends URL {}, {
        createObjectURL: (file: Blob) => {
          const url = `blob:test/${String(files.size)}`;

          files.set(url, file);

          return url;
        },
        revokeObjectURL: vi.fn(),
      }),
    );
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function click(this: HTMLAnchorElement) {
        const file = files.get(this.href);

        if (file) saved.push({ file, name: this.download });
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useEventsExport());

    expect(result.current).toStrictEqual({
      exportEvents: expect.any(Function),
    });
  });

  it("bounds an open event by the midnights of the days exported", async () => {
    serveCalendarApi({
      events: createEvents(1).map((event) => ({
        ...event,
        end: OPEN_END.toISOString(),
        start: OPEN_START.toISOString(),
      })),
    });

    await exportMarch({ format: "ics" });

    const file = await readSaved().text();

    // New York's clocks go forward in March.
    expect(file).toContain("DTSTART:20260301T050000Z");
    expect(file).toContain("DTEND:20260401T040000Z");
  });

  it("saves one file named for its days", async () => {
    serveCalendarApi({ events: createEvents(3) });

    await expect(exportMarch()).resolves.toBe(3);

    expect(saved.map(({ name }) => name)).toStrictEqual([
      "caelundas_2026-03-01_2026-03-31.json",
    ]);
    expect(JSON.parse(await readSaved().text())).toHaveLength(3);
  });

  it("saves nothing when there are no events", async () => {
    serveCalendarApi({ events: [] });

    await expect(exportMarch()).resolves.toBe(0);

    expect(saved).toStrictEqual([]);
  });

  it("packs many events into numbered files that each stand alone", async () => {
    const onProgress = vi.fn<EventsExport["onProgress"]>();

    serveCalendarApi({ events: createEvents(5001) });

    await expect(exportMarch({ format: "ics", onProgress })).resolves.toBe(
      5001,
    );

    expect(saved.map(({ name }) => name)).toStrictEqual([
      "caelundas_2026-03-01_2026-03-31_ics.zip",
    ]);

    const files = Object.entries(
      unzipSync(new Uint8Array(await readSaved().arrayBuffer())),
    ).map(([name, content]) => ({ name, text: strFromU8(content) }));

    expect(files.map(({ name }) => name)).toStrictEqual(
      [1, 2, 3, 4, 5, 6].map(
        (place) => `caelundas_2026-03-01_2026-03-31_${String(place)}-of-6.ics`,
      ),
    );

    for (const { text } of files) {
      expect(text).toMatch(/^BEGIN:VCALENDAR\r\n[^]*\r\nEND:VCALENDAR\r\n$/u);
    }

    const names = files.flatMap(
      ({ text }) => text.match(/SUMMARY:Event \d+/gu) ?? [],
    );

    expect(names).toHaveLength(5001);
    expect(new Set(names).size).toBe(5001);
    expect(onProgress.mock.calls).toStrictEqual(
      [1, 2, 3, 4, 5, 6].map((done) => [done, 6]),
    );
  });

  it("rejects, saving nothing, when a read fails", async () => {
    serveCalendarApi().fail("No database");

    await expect(exportMarch()).rejects.toThrow("No database");

    expect(saved).toStrictEqual([]);
  });
});
