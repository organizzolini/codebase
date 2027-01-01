import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { CATALOG } from "../../../testing/metrics/metric-catalog";
import { createSearchWrapper } from "../../../testing/render-with-search";

import { CalendarPage } from "./calendar-page";

import type { CalendarData } from "./components/index-calendar/calendar-loader.types";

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

describe(CalendarPage, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper();

    render(
      <CalendarPage
        className="calendar-page"
        loaded={LOADED}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("calendar-page").className).toBe("calendar-page");
    expect(screen.getByTestId("index-calendar")).toBeDefined();
  });

  it("leaves a link naming an attribute no menu offers as it is", async () => {
    serveCalendarApi();
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
      grouping: { facets: ["missing"] },
    });
    const before = getHistoryLength();

    render(<CalendarPage loaded={LOADED} />, { wrapper });

    expect(getSearch().grouping?.facets).toStrictEqual(["missing"]);
    expect(getHistoryLength()).toBe(before);
  });
});
