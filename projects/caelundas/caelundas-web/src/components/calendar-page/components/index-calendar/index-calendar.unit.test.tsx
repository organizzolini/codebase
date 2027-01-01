import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { dateRule, filterRule } from "../../../../../testing/event-filters";
import { CATALOG } from "../../../../../testing/metrics/metric-catalog";
import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { IndexCalendar } from "./index-calendar";

import type { UseLayoutParametersResult } from "../../../query-bar/hooks/use-layout-parameters/use-layout-parameters.types";
import type { CalendarData } from "./calendar-loader.types";

const HANDLERS: UseLayoutParametersResult = {
  handleDateChange: () => {},
  handleDayOpen: () => {},
  handleDayScroll: () => {},
  handleLayoutChange: () => {},
  handleRangeChange: () => {},
  params: {},
};

const LOADED: CalendarData = {
  anchor: new Date("2026-03-04T12:00:00.000Z"),
  attributes: [],
  catalog: CATALOG,
  emptiness: null,
  events: [],
  filter: undefined,
  grouping: { facets: [] },
  groups: null,
  isDivided: true,
  layout: "calendar-month",
  metrics: null,
  page: null,
  timezone: "America/New_York",
  valuedAttributes: [],
};

describe(IndexCalendar, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper();

    render(
      <IndexCalendar
        className="index-calendar"
        layout="calendar-month"
        layoutHandlers={HANDLERS}
        loaded={LOADED}
        shown={{ groups: null, metrics: null }}
        timeZone="America/New_York"
        isWide
      />,
      { wrapper },
    );

    expect(screen.getByTestId("index-calendar").className).toBe(
      "index-calendar",
    );
  });

  it("shows the emptiness notice only once fetching settles, and clears filters", async () => {
    serveCalendarApi();
    const { getSearch, wrapper } = await createSearchWrapper({
      filtering: {
        rules: [
          dateRule("2026-03-01"),
          filterRule("body", "IS", ["body-mars"]),
        ],
      },
    });
    const emptyLoaded: CalendarData = {
      ...LOADED,
      emptiness: { kind: "filter" },
    };

    const { rerender } = render(
      <IndexCalendar
        layout="calendar-month"
        layoutHandlers={HANDLERS}
        loaded={emptyLoaded}
        shown={{ groups: null, metrics: null }}
        timeZone="America/New_York"
        isFetching
        isWide
      />,
      { wrapper },
    );

    expect(screen.queryByTestId("layout-empty")).toBeNull();

    rerender(
      <IndexCalendar
        isFetching={false}
        layout="calendar-month"
        layoutHandlers={HANDLERS}
        loaded={emptyLoaded}
        shown={{ groups: null, metrics: null }}
        timeZone="America/New_York"
        isWide
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    await waitFor(() => {
      expect(getSearch().filtering?.rules).toStrictEqual([
        dateRule("2026-03-01"),
      ]);
    });
  });

  it("moves the query bar below the calendar when the link says compact", async () => {
    serveCalendarApi();
    const parameters = { display: ["compact" as const] };
    const { wrapper } = await createSearchWrapper(parameters);

    render(
      <IndexCalendar
        layout="calendar-month"
        layoutHandlers={{ ...HANDLERS, params: parameters }}
        loaded={LOADED}
        shown={{ groups: null, metrics: null }}
        timeZone="America/New_York"
        isWide
      />,
      { wrapper },
    );

    expect(screen.getByTestId("calendar-toolbar").className).toBe("order-last");
  });

  it("passes selected columns through on the table layout", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper({
      selecting: { attributes: ["name"] },
    });

    render(
      <IndexCalendar
        layout="table"
        layoutHandlers={HANDLERS}
        loaded={LOADED}
        shown={{ groups: null, metrics: null }}
        timeZone="America/New_York"
        isWide
      />,
      { wrapper },
    );

    expect(screen.getByTestId("layout-database-table")).toBeDefined();
  });
});
