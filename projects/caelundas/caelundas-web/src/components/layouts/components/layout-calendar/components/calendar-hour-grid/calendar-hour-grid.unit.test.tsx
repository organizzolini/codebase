import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EventCalendar } from "@codebase/presentation";

import { createRouterQueryWrapper } from "../../../../../../../testing/api/query-client";
import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { MetricCatalogFixture } from "../../../../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { CalendarHourGrid } from "./calendar-hour-grid";

import type { CalendarHourGridProperties } from "./calendar-hour-grid";
import type { ReactNode } from "react";

const RouterWrapper = createRouterQueryWrapper();
const EVENT = createRecord(
  "both",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
  ["Aspect", "Eclipse"],
);
// Runs through the whole week shown.
const WHOLE = createRecord(
  "whole",
  "2026-02-27T12:00:00Z",
  "2026-03-10T12:00:00Z",
);
const FIELDS = createEventGroupFields([
  valuedAttribute({
    id: "kind",
    name: "Kind",
    values: [
      attributeValue({ count: 1, id: "kind-aspect", name: "Aspect" }),
      attributeValue({ count: 1, id: "kind-eclipse", name: "Eclipse" }),
    ],
  }),
]);
const PROPERTIES: CalendarHourGridProperties = {
  anchorDay: "2026-03-04",
  blocks: [
    {
      data: EVENT,
      end: EVENT.end,
      id: EVENT.id,
      start: EVENT.start,
      title: EVENT.name,
    },
  ],
  compact: false,
  days: ["2026-02-22", "2026-03-14"],
  events: [EVENT],
  isDivided: false,
  onDayScroll: () => {},
  pending: new Set(),
  period: ["2026-03-01", "2026-03-07"],
  scale: "week",
  timeZone: "UTC",
};

/** The names of the hours' columns. */
function readColumns(): (null | string)[] {
  return within(screen.getByRole("group", { name: "Hours" }))
    .getAllByRole("group")
    .map(({ ariaLabel }) => ariaLabel);
}

function renderGrid(change: Partial<CalendarHourGridProperties> = {}): void {
  render(
    <CalendarHourGrid
      {...PROPERTIES}
      {...change}
    />,
    { wrapper: Wrapper },
  );
}

/** What the grid is drawn in: a router, the catalog, its groups and the event calendar. */
function Wrapper({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <RouterWrapper>
      <MetricCatalogFixture>
        <CalendarGroupsHarness
          fields={FIELDS}
          grouping={{ facets: ["kind"] }}
          groups={[]}
        >
          <EventCalendar
            events={[]}
            timeZone="UTC"
          >
            {children}
          </EventCalendar>
        </CalendarGroupsHarness>
      </MetricCatalogFixture>
    </RouterWrapper>
  );
}

describe(CalendarHourGrid, () => {
  it("applies its class name", () => {
    render(
      <CalendarHourGrid
        {...PROPERTIES}
        className="calendar-hour-grid"
      />,
      {
        wrapper: Wrapper,
      },
    );

    expect(screen.getByTestId("calendar-hour-grid").className).toBe(
      "calendar-hour-grid",
    );
  });

  it("draws the week's seven days whole, with no row for a facet", () => {
    renderGrid();

    expect(readColumns()).toHaveLength(7);
    expect(screen.queryByRole("group", { name: "Kind" })).toBeNull();
    expect(screen.getAllByText("both")).toHaveLength(1);
  });

  it("heads a divided day's columns with a row for each facet, its event in each", () => {
    renderGrid({ isDivided: true });

    expect(
      within(screen.getByRole("group", { name: "Kind" }))
        .getAllByTestId("calendar-group-heading")
        .map(({ textContent }) => textContent)
        .filter((text) => text !== ""),
    ).toStrictEqual(["Aspect1", "Eclipse1"]);
    expect(
      readColumns().filter((name) => /, (?:Aspect|Eclipse)$/u.test(name ?? "")),
    ).toHaveLength(2);
    expect(screen.getAllByText("both")).toHaveLength(2);
  });

  it("gives a day the whole page", () => {
    renderGrid({ period: ["2026-03-04", "2026-03-04"], scale: "day" });

    expect(readColumns()).toHaveLength(1);
  });

  it.each(["day", "week"] as const)(
    "draws the %s's rows from the one that changes least as it scrolls to the one that changes most",
    (scale) => {
      renderGrid({
        events: [EVENT, WHOLE],
        isDivided: true,
        scale,
        ...(scale === "day" && { period: ["2026-03-04", "2026-03-04"] }),
      });

      expect(
        screen
          .getAllByTestId("calendar-grid-row")
          .map(({ ariaLabel }) => ariaLabel),
      ).toStrictEqual(["All week", "Days", "Kind", "All day", "Hours"]);
    },
  );
});
