import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { createSearchWrapper } from "../../../testing/render-with-search";

import { CalendarPage } from "./calendar-page";

import type { CalendarData } from "./components/index-calendar/calendar-loader.types";

const LOADED: CalendarData = {
  anchor: new Date("2026-03-04T12:00:00.000Z"),
  dataset: null,
  emptiness: null,
  events: [],
  facets: [],
  filter: undefined,
  grouping: [],
  groups: null,
  layout: "month",
  metrics: null,
  page: null,
  spanning: [],
  views: [],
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

  it("drops unoffered tags from the link in place", async () => {
    serveCalendarApi();
    const { getSearch, wrapper } = await createSearchWrapper({
      group: ["tag:missing"],
    });

    render(
      <CalendarPage
        group={[{ field: "tag:missing" }]}
        loaded={LOADED}
      />,
      { wrapper },
    );

    await waitFor(() => {
      expect(getSearch().group).toBeUndefined();
    });
  });
});
