import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRouterQueryWrapper } from "../../../testing/api/query-client";
import {
  readServedApi,
  serveCalendarApi,
} from "../../../testing/calendar/calendar-api/calendar-api";
import { readMetricTree } from "../../../testing/calendar/calendar-api/calendar-group-tree";
import { createEventRecord } from "../../../testing/calendar/calendar-records";
import { createLoadedMetrics } from "../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../testing/metrics/metric-catalog";

import { Layouts } from "./layouts";
import { STICKY_HEADINGS_CLASS_NAME } from "./components/layout-calendar/components/calendar-hour-grid/calendar-hour-grid.constants";
import { PAGE_SCROLLING_CLASS_NAME } from "./layouts.constants";

import type { RenderResult } from "@testing-library/react";
import type { ReactNode } from "react";

/** The layouts over the loaded catalog, in a router, whose links the hour grid follows. */
function renderLayouts(ui: ReactNode): RenderResult {
  const RouterWrapper = createRouterQueryWrapper();

  return render(ui, {
    wrapper: ({ children }) => (
      <RouterWrapper>
        <MetricCatalogFixture>{children}</MetricCatalogFixture>
      </RouterWrapper>
    ),
  });
}

describe(Layouts, () => {
  it("applies its class name", () => {
    render(
      <Layouts
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layouts"
        events={[]}
        grouping={{ facets: [] }}
        layout="calendar-month"
        loadedMetrics={null}
        onDateChange={() => {}}
        timeZone="America/New_York"
        tree={null}
        valuedAttributes={[]}
      />,
      { wrapper: createRouterQueryWrapper() },
    );

    expect(screen.getByTestId("layouts").className).toBe("layouts");
  });

  it("keeps the same toolbar, and the focus in it, as the view changes", () => {
    const properties = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: [],
      filters: () => <button type="button">Filters</button>,
      grouping: { facets: [] },
      loadedMetrics: null,
      onDateChange: () => {},
      timeZone: "America/New_York",
      tree: null,
      valuedAttributes: [],
    };
    const { rerender } = renderLayouts(
      <Layouts
        {...properties}
        layout="calendar-month"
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
        layout="calendar-week"
      />,
    );

    expect(screen.getByTestId("calendar-toolbar")).toBe(toolbar);

    rerender(
      <Layouts
        {...properties}
        layout="calendar-week"
        filtersBelow
      />,
    );

    // Floated at the bottom, it is the same toolbar after the layout.
    expect(toolbar.className).toBe("order-last");
    expect(document.activeElement).toBe(selector);
  });

  it("keeps a card's width through a load and another layout", () => {
    const properties = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: [createEventRecord()],
      grouping: { facets: [] },
      loadedMetrics: null,
      onDateChange: () => {},
      timeZone: "America/New_York",
      tree: null,
      valuedAttributes: [],
    };
    const { rerender } = renderLayouts(
      <Layouts
        {...properties}
        layout="grid"
      />,
    );
    const handle = screen.getByLabelText("Width of card 1");
    // What the packing says of a grid of three columns.
    handle.setAttribute("aria-valuemax", "3");
    handle.setAttribute("aria-valuenow", "1");
    fireEvent.keyDown(handle, { key: "ArrowRight" });

    rerender(
      <Layouts
        {...properties}
        layout="grid"
        isLoading
      />,
    );
    rerender(
      <Layouts
        {...properties}
        layout="table"
      />,
    );

    expect(screen.queryByTestId("layout-database-cards")).toBeNull();

    rerender(
      <Layouts
        {...properties}
        layout="grid"
      />,
    );

    expect(
      screen.getByLabelText("Width of card 1").parentElement?.dataset["width"],
    ).toBe("2");
  });

  it.each(["calendar-month", "calendar-week", "table"] as const)(
    "scrolls the page, not the %s, behind floating filters",
    (layout) => {
      renderLayouts(
        <Layouts
          anchor={new Date("2026-03-01T12:00:00.000Z")}
          events={[]}
          grouping={{ facets: [] }}
          layout={layout}
          loadedMetrics={null}
          onDateChange={() => {}}
          timeZone="America/New_York"
          tree={null}
          valuedAttributes={[]}
          filtersBelow
        />,
      );

      expect(
        screen.getByTestId("calendar-toolbar").nextElementSibling?.className,
      ).toContain(PAGE_SCROLLING_CLASS_NAME);
    },
  );

  it("holds a wide week's day headers solid while the page scrolls", () => {
    renderLayouts(
      <Layouts
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        events={[]}
        grouping={{ facets: [] }}
        layout="calendar-week"
        loadedMetrics={null}
        onDateChange={() => {}}
        timeZone="America/New_York"
        tree={null}
        valuedAttributes={[]}
        filtersBelow
      />,
    );

    expect(screen.getByTestId("calendar-grid-headings").className).toBe(
      STICKY_HEADINGS_CLASS_NAME,
    );
  });

  it.each([
    ["charts", "layout-database-charts"],
    ["totals", "layout-database-totals"],
  ] as const)(
    "draws the %s layout, and keeps the toolbar, over the table's days",
    async (layout, testId) => {
      serveCalendarApi();

      const grouping = { facets: ["body"] };
      const loadedMetrics = createLoadedMetrics();
      const tree = await readMetricTree({
        compare: true,
        grouping,
        loadedMetrics,
      });

      renderLayouts(
        <Layouts
          anchor={new Date("2026-03-01T12:00:00.000Z")}
          events={[]}
          grouping={grouping}
          layout={layout}
          loadedMetrics={loadedMetrics}
          onDateChange={() => {}}
          timeZone="America/New_York"
          tree={tree}
          valuedAttributes={[]}
          compare
        />,
      );

      expect(screen.getByTestId(testId)).toBeDefined();
      expect(screen.getByTestId("calendar-toolbar")).toBeDefined();

      // The groups were read comparing (current + previous period together), by the load, and nothing is read again.
      const readsAfterLoad = readServedApi().requests.calendarEvents.length;

      expect(readsAfterLoad).toBeGreaterThan(0);
      expect(
        readServedApi().requests.calendarEvents.length,
      ).toBeGreaterThanOrEqual(2);
      expect(
        readServedApi().requests.calendarEvents[0]?.selection,
      ).toContainEqual("events");

      await waitFor(() => {
        expect(
          screen.queryAllByTestId("metric-chart").length +
            screen.queryAllByTestId("totals-card").length,
        ).toBeGreaterThan(0);
      });

      expect(readServedApi().requests.calendarEvents).toHaveLength(
        readsAfterLoad,
      );
    },
  );

  it.each(["calendar-month", "timeline"] as const)(
    "moves the %s view from the navigation it hands the filters",
    (layout) => {
      const onDateChange = vi.fn<(date: Date) => void>();

      renderLayouts(
        <Layouts
          anchor={new Date("2026-03-15T12:00:00.000Z")}
          events={[]}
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
          grouping={{ facets: [] }}
          layout={layout}
          loadedMetrics={null}
          onDateChange={onDateChange}
          timeZone="America/New_York"
          tree={null}
          valuedAttributes={[]}
        />,
      );

      expect(screen.getAllByText("March 2026")).not.toHaveLength(0);

      fireEvent.click(screen.getByRole("button", { name: "Next" }));

      expect(onDateChange).toHaveBeenCalledTimes(1);
      expect(onDateChange.mock.lastCall?.[0].getUTCMonth()).toBe(3);
    },
  );

  describe("colors", () => {
    const INGRESS = createEventRecord({
      attributes: [
        {
          depth: 1,
          id: "kind-sign",
          name: "Sign",
          names: ["Kind", "Sign"],
          path: "kind_sign",
        },
      ],
      id: "event-ingress",
      name: "Sun Ingress Aries",
      note: "The Sun enters Aries",
      start: new Date("2026-03-20T14:46:00.000Z"),
      timezone: "America/New_York",
    });

    function renderWeek(colors: boolean): void {
      renderLayouts(
        <Layouts
          anchor={new Date("2026-03-20T12:00:00.000Z")}
          colors={colors}
          events={[INGRESS]}
          grouping={{ facets: [] }}
          layout="calendar-week"
          loadedMetrics={null}
          onDateChange={() => {}}
          timeZone="America/New_York"
          tree={null}
          valuedAttributes={[]}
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
