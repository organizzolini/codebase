import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { facet } from "../../../testing/calendar/calendar-builders";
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
  layout: "calendar-month",
  metrics: null,
  page: null,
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
      group: [["missing"]],
    });

    render(
      <CalendarPage
        group={[["missing"]]}
        loaded={{
          ...LOADED,
          facets: [facet({ id: "missing", isGroupable: false, name: "No" })],
        }}
      />,
      { wrapper },
    );

    await waitFor(() => {
      expect(getSearch().group).toBeUndefined();
    });
  });
});
