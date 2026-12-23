import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { IndexCalendar } from "./index-calendar";

import type { UseLayoutParametersResult } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
import type { CalendarData } from "./calendar-loader.types";

const HANDLERS: UseLayoutParametersResult = {
  handleAllDayModeChange: () => {},
  handleColorsChange: () => {},
  handleCompareChange: () => {},
  handleDateChange: () => {},
  handleDayOpen: () => {},
  handleLayoutChange: () => {},
  handleRangeChange: () => {},
  handleScaleChange: () => {},
  handleSymbolsChange: () => {},
  params: {},
};

const LOADED: CalendarData = {
  anchor: new Date("2026-03-04T12:00:00.000Z"),
  dataset: null,
  emptiness: null,
  events: [],
  facets: [],
  filter: undefined,
  grouping: [],
  groups: null,
  layout: "calendar-month",
  metrics: null,
  page: null,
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
      filter: {
        combinator: "and",
        rules: [{ field: "tag:body", operator: "is", value: "Mars" }],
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
      expect(getSearch().filter).toBeUndefined();
    });
  });

  it("passes selected columns through on the table layout", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper({
      "select.columns": ["name"],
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
