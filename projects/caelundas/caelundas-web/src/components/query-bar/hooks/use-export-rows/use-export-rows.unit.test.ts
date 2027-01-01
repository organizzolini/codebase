import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  attributeRow,
  ROOT_ROW,
  valuedAttribute,
} from "../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useEventsExport } from "./hooks/use-events-export/use-events-export";
import { useExportRows } from "./use-export-rows";

import type { UseEventsExportResult } from "./hooks/use-events-export/use-events-export.types";
import type {
  UseExportRowsProperties,
  UseExportRowsResult,
} from "./use-export-rows.types";
import type { QueryMenuNode } from "@codebase/presentation";

vi.hoisted(() => {
  vi.resetModules();
});

vi.mock(import("./hooks/use-events-export/use-events-export"));

const exportEvents = vi.fn<UseEventsExportResult["exportEvents"]>();

const PROPERTIES: UseExportRowsProperties = {
  attributes: [ROOT_ROW, attributeRow({ name: "Kind", slug: "kind" })],
  isUnread: false,
  layout: "calendar-month",
  value: {
    display: [],
    filtering: {
      rules: [{ field: "kind", operator: "IS", values: ["kind_aspect"] }],
    },
    layout: "calendar-month",
    sorting: {
      facets: [
        { field: "events", order: "DESCENDING" },
        { field: "start", order: "ASCENDING" },
      ],
    },
  },
  valuedAttributes: [
    valuedAttribute({ id: "kind", name: "Kind" }),
    valuedAttribute({ id: "month", isDerived: true, name: "Start / Month" }),
  ],
};

/** Presses a format's button. */
function press(row: QueryMenuNode, format: string): void {
  if (row.input?.kind !== "buttons") throw new Error("The row has no buttons.");

  row.input.onValueChange(format);
}

/** The export row, on a link of these days. */
async function renderRow(
  days: readonly string[] = [],
  properties: Partial<UseExportRowsProperties> = {},
): Promise<() => QueryMenuNode> {
  const { wrapper } = await createSearchWrapper(
    days.length === 0
      ? {}
      : {
          filtering: {
            rules: [{ field: "date", operator: "BETWEEN", values: days }],
          },
        },
  );
  const { result } = renderHook<UseExportRowsResult, unknown>(
    () => useExportRows({ ...PROPERTIES, ...properties }),
    { wrapper },
  );

  await waitFor(() => {
    expect(result.current.items).toHaveLength(1);
  });

  return () => {
    const [row] = result.current.items;

    if (!row) throw new Error("There is no export row.");

    return row;
  };
}

describe(useExportRows, () => {
  beforeEach(() => {
    exportEvents.mockReset().mockResolvedValue(1);
    vi.mocked(useEventsExport).mockReturnValue({ exportEvents });
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useExportRows(PROPERTIES), { wrapper });

    expect(result.current).toStrictEqual({
      items: [
        expect.objectContaining({
          disabled: false,
          input: expect.objectContaining({
            options: [
              expect.objectContaining({ label: "ICS" }),
              expect.objectContaining({ label: "CSV" }),
              expect.objectContaining({ label: "JSON" }),
            ],
          }),
          label: "Export events",
          note: "Save the dates and filters shown as a ZIP.",
        }),
      ],
    });
  });

  it("waits for the attributes, which the filters need", async () => {
    const row = await renderRow([], { isUnread: true });

    expect(row().disabled).toBe(true);
  });

  it("exports the link's days, filters and sort, without a metric's sort", async () => {
    const row = await renderRow(["2026-03-01", "2026-04-04"]);

    await act(async () => {
      press(row(), "csv");
      await Promise.resolve();
    });

    expect(exportEvents).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      expect.objectContaining({
        fields: ["Kind"],
        format: "csv",
        query: {
          days: ["2026-03-01", "2026-04-04"],
          filter: {
            and: [
              {
                condition: {
                  field: "kind",
                  operator: "IS",
                  values: ["kind_aspect"],
                },
              },
            ],
          },
          sort: [{ field: "start", order: "ASCENDING" }],
        },
      }),
    );
  });

  it("exports the layout's own days when the link names none", async () => {
    vi.useFakeTimers({
      now: new Date("2026-03-04T12:00:00Z"),
      toFake: ["Date"],
    });

    try {
      const row = await renderRow([], { layout: "calendar-year" });

      await act(async () => {
        press(row(), "ics");
        await Promise.resolve();
      });
    } finally {
      vi.useRealTimers();
    }

    expect(exportEvents.mock.lastCall?.[1].query.days).toStrictEqual([
      "2026-01-01",
      "2026-12-31",
    ]);
  });

  it("says how far it is, and takes no other press meanwhile", async () => {
    let finish = (_count: number): void => {};
    const promise = new Promise<number>((resolve) => {
      finish = resolve;
    });

    exportEvents.mockReturnValue(promise);

    const row = await renderRow();

    act(() => {
      press(row(), "ics");
    });

    expect(row()).toMatchObject({
      disabled: true,
      input: { value: "ics" },
      note: "Reading part 1 of 1…",
    });

    act(() => {
      exportEvents.mock.lastCall?.[1].onProgress(5, 22);
    });

    expect(row().note).toBe("Reading part 6 of 22…");

    await act(async () => {
      finish(21_869);
      await promise;
    });

    expect(row()).toMatchObject({
      disabled: false,
      input: { value: "" },
      note: "Save the dates and filters shown as a ZIP.",
    });
  });

  it("says when there was nothing to export", async () => {
    exportEvents.mockResolvedValue(0);

    const row = await renderRow();

    await act(async () => {
      press(row(), "ics");
      await Promise.resolve();
    });

    expect(row().note).toBe("There are no events to export.");
  });

  it("says when it failed, and can be tried again", async () => {
    exportEvents.mockRejectedValue(new Error("No database"));

    const row = await renderRow();

    await act(async () => {
      press(row(), "ics");
      await Promise.resolve();
    });

    expect(row()).toMatchObject({
      disabled: false,
      note: "The export failed. Try again.",
    });
  });
});
