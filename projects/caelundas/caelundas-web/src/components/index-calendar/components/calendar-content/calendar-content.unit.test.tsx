import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createSearchWrapper } from "../../../../../testing/render-with-search";
import { CalendarProviders } from "../calendar-providers/calendar-providers";

import { CalendarContent } from "./calendar-content";

import type { UseLayoutParametersResult } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
import type { CalendarData } from "../../calendar-loader.types";
import type { UseIndexCalendarResult } from "../../hooks/use-index-calendar/use-index-calendar.types";

const DERIVED: UseIndexCalendarResult = {
  allDayMode: "grouped",
  anchor: new Date("2026-03-04T12:00:00.000Z"),
  colors: true,
  compare: false,
  fields: [],
  firstPosition: undefined,
  handleSortChange: () => {},
  sort: undefined,
  symbols: "glyphs",
};

const HANDLERS: UseLayoutParametersResult = {
  handleAllDayModeChange: () => {},
  handleColorsChange: () => {},
  handleCompareChange: () => {},
  handleDateChange: () => {},
  handleDayOpen: () => {},
  handleLayoutChange: () => {},
  handleRangeChange: vi.fn<UseLayoutParametersResult["handleRangeChange"]>(),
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
  layout: "month",
  metrics: null,
  page: null,
  spanning: [],
  views: [],
};

describe(CalendarContent, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    const { wrapper } = await createSearchWrapper({
      "select.columns": ["name"],
    });

    render(
      <CalendarContent
        className="calendar-content"
        derived={DERIVED}
        layout="table"
        layoutHandlers={HANDLERS}
        loaded={LOADED}
        shown={{ groups: null, metrics: null }}
        timeZone="America/New_York"
        isWide
      />,
      {
        wrapper: ({ children }) => {
          const SearchWrapper = wrapper;

          return (
            <SearchWrapper>
              <CalendarProviders className="contents">
                {children}
              </CalendarProviders>
            </SearchWrapper>
          );
        },
      },
    );

    expect(screen.getByTestId("calendar-content").className).toBe(
      "calendar-content",
    );
  });
});
