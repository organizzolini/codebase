import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  readServedApi,
  serveCalendarApi,
} from "../../../../testing/calendar/calendar-api";
import { createLoadedMetrics } from "../../../../testing/metrics/loaded-metrics";
import { renderWithCatalog } from "../../../../testing/metrics/metric-catalog";

import { Layouts } from "./layouts";

describe(Layouts, () => {
  it("applies its class name", () => {
    render(
      <Layouts
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layouts"
        events={[]}
        facets={[]}
        grouping={[]}
        loadedMetrics={null}
        onDateChange={() => {}}
        spanning={[]}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("layouts").className).toBe("layouts");
  });

  it("keeps the same toolbar, and the focus in it, as the view changes", () => {
    const properties = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: [],
      facets: [],
      filters: () => <button type="button">Filters</button>,
      grouping: [],
      loadedMetrics: null,
      onDateChange: () => {},
      spanning: [],
      timeZone: "America/New_York",
    };
    const { rerender } = renderWithCatalog(
      <Layouts
        {...properties}
        layout="month"
      />,
    );
    const toolbar = screen.getByTestId("calendar-toolbar");
    const selector = screen.getByRole("button", { name: "Filters" });

    selector.focus();

    rerender(
      <Layouts
        {...properties}
        layout="timeline"
      />,
    );

    expect(screen.getByTestId("calendar-toolbar")).toBe(toolbar);
    expect(document.activeElement).toBe(selector);

    rerender(
      <Layouts
        {...properties}
        layout="week"
      />,
    );

    expect(screen.getByTestId("calendar-toolbar")).toBe(toolbar);
  });

  it.each([
    ["charts", "layout-database-charts"],
    ["totals", "layout-database-totals"],
  ] as const)(
    "draws the %s layout, and keeps the toolbar, over the table's days",
    async (layout, testId) => {
      serveCalendarApi();
      renderWithCatalog(
        <Layouts
          anchor={new Date("2026-03-01T12:00:00.000Z")}
          events={[]}
          facets={[]}
          grouping={[{ field: "tag:body" }]}
          layout={layout}
          loadedMetrics={createLoadedMetrics()}
          onDateChange={() => {}}
          spanning={[]}
          timeZone="America/New_York"
          compare
        />,
      );

      expect(screen.getByTestId(testId)).toBeDefined();
      expect(screen.getByTestId("calendar-toolbar")).toBeDefined();

      // The groups are read comparing, and the load's metrics are not read again.
      await waitFor(() => {
        expect(readServedApi().requests.groupPages[0]?.extras).toMatchObject({
          compareToPrevious: true,
          metrics: ["events"],
        });
      });

      expect(readServedApi().requests.metrics).toHaveLength(0);
    },
  );

  it.each(["month", "timeline"] as const)(
    "moves the %s view from the navigation it hands the filters",
    (layout) => {
      const onDateChange = vi.fn<(date: Date) => void>();

      renderWithCatalog(
        <Layouts
          anchor={new Date("2026-03-15T12:00:00.000Z")}
          events={[]}
          facets={[]}
          filters={({ navigation }) => (
            <>
              <span>{navigation.title}</span>
              <button
                onClick={navigation.next}
                type="button"
              >
                Next
              </button>
            </>
          )}
          grouping={[]}
          layout={layout}
          loadedMetrics={null}
          onDateChange={onDateChange}
          spanning={[]}
          timeZone="America/New_York"
        />,
      );

      expect(screen.getAllByText("March 2026")).not.toHaveLength(0);

      fireEvent.click(screen.getByRole("button", { name: "Next" }));

      expect(onDateChange).toHaveBeenCalledTimes(1);
      expect(onDateChange.mock.lastCall?.[0].getUTCMonth()).toBe(3);
    },
  );

  describe("colors", () => {
    const INGRESS = {
      color: null,
      durationMinutes: 0,
      end: new Date("2026-03-20T14:46:00.000Z"),
      groups: [],
      id: "event-ingress",
      name: "Sun Ingress Aries",
      note: "The Sun enters Aries",
      start: new Date("2026-03-20T14:46:00.000Z"),
      tags: [
        {
          depth: 2,
          id: "tag-zodiac-ingress",
          name: "Sign",
          path: "Ingress / Stay / Full Sign",
        },
      ],
      timezone: "America/New_York",
    };

    function renderWeek(colors: boolean): void {
      renderWithCatalog(
        <Layouts
          anchor={new Date("2026-03-20T12:00:00.000Z")}
          colors={colors}
          events={[INGRESS]}
          facets={[]}
          grouping={[]}
          layout="week"
          loadedMetrics={null}
          onDateChange={() => {}}
          spanning={[]}
          timeZone="America/New_York"
        />,
      );
    }

    it("draws each event in the color of its kind", () => {
      renderWeek(true);

      const pill = document.querySelector<HTMLElement>(
        "[data-slot='event-calendar-event']",
      );

      expect(pill?.getAttribute("style")).toContain("#10b981");
    });

    it("draws events in the default color with colors off", () => {
      renderWeek(false);

      const pill = document.querySelector<HTMLElement>(
        "[data-slot='event-calendar-event']",
      );

      expect(pill?.getAttribute("style")).not.toContain("#10b981");
    });
  });
});
