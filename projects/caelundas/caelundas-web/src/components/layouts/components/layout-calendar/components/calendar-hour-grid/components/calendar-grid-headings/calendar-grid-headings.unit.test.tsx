import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createHourDay,
  groupNode,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../../../testing/calendar/calendar-groups";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { CalendarGridHeadings } from "./calendar-grid-headings";

import type { CalendarGridHeadingsProperties } from "./calendar-grid-headings";
import type { ReactNode } from "react";

const PROPERTIES: CalendarGridHeadingsProperties = {
  current: "week",
  days: [createHourDay("2026-03-04")],
  facets: [],
  geometry: {
    columns: [],
    days: [{ id: "2026-03-04", start: 0, width: 240 }],
    headings: [
      [
        {
          group: groupNode({ id: "Aspect", label: "Aspect" }),
          id: "aspect",
          isLast: false,
          start: 0,
          width: 120,
        },
        {
          group: groupNode({ id: "Eclipse", label: "Eclipse" }),
          id: "eclipse",
          isLast: true,
          start: 120,
          width: 120,
        },
      ],
    ],
    weeks: [],
    width: 240,
  },
  getEdge: (isLast) => (isLast ? "last" : "inner"),
  onOpenDay: undefined,
  window: [0, 240],
};

/** The catalog and the open groups the headings read. */
function Wrapper({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <MetricCatalogFixture>
      <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>
    </MetricCatalogFixture>
  );
}

describe(CalendarGridHeadings, () => {
  it("applies its class name", () => {
    render(
      <CalendarGridHeadings
        {...PROPERTIES}
        className="calendar-grid-headings"
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByTestId("calendar-grid-headings").className).toBe(
      "calendar-grid-headings",
    );
  });

  it("heads the days alone when nothing divides them", () => {
    render(<CalendarGridHeadings {...PROPERTIES} />, { wrapper: Wrapper });

    expect(screen.getAllByTestId("calendar-grid-row")).toHaveLength(1);
    expect(screen.queryByTestId("calendar-group-heading")).toBeNull();
  });

  it("adds a row of groups for a facet, a line after a day's last", () => {
    render(
      <CalendarGridHeadings
        {...PROPERTIES}
        facets={["kind"]}
      />,
      { wrapper: Wrapper },
    );

    const headings = within(
      screen.getAllByTestId("calendar-grid-row")[1] ?? document.body,
    ).getAllByTestId("calendar-group-heading");

    expect(headings.map(({ textContent }) => textContent)).toStrictEqual([
      "Aspect0",
      "Eclipse0",
    ]);
    expect(headings.map(({ className }) => className)).toStrictEqual([
      "h-full min-h-8 inner",
      "h-full min-h-8 last",
    ]);
  });
});
