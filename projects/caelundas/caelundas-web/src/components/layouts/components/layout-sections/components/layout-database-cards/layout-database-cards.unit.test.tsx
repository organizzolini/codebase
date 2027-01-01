import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DERIVED_ATTRIBUTES } from "../../../../../../../testing/calendar/calendar-builders";
import { createEventRecord } from "../../../../../../../testing/calendar/calendar-records";
import { emptyStore } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities";

import { LayoutDatabaseCards } from "./layout-database-cards";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { useGroupFacets as UseGroupFacets } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import type { UseGroupFacetsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.types";

vi.hoisted(() => {
  vi.resetModules();
});

const { useGroupFacets } = vi.hoisted(() => ({
  useGroupFacets: vi.fn<typeof UseGroupFacets>(),
}));

vi.mock(
  import("../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets"),
  () => ({ useGroupFacets }),
);

const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENT: CalendarEventRecord = createEventRecord({
  id: "a",
  name: "Mars Conjunct Venus",
  start: AT,
});

/** One group of one event, as the facets hold it. */
const FACETS: UseGroupFacetsResult = {
  error: null,
  expandAll: vi.fn(),
  failed: new Set<string>(),
  groups: [
    {
      children: [],
      columnCounts: [0, 1, 1, 1],
      count: 1,
      events: {
        events: [EVENT],
        page: { count: 1, page: 1, size: 100, total: 1 },
      },
      hasChildren: false,
      id: "/0:aspect",
      key: "aspect",
      label: "Aspect",
      level: 0,
    },
  ],
  loadMore: vi.fn(),
  loadMoreEvents: vi.fn(),
  pages: new Map(),
  retry: vi.fn(),
};

function renderList(
  properties: Partial<Parameters<typeof LayoutDatabaseCards>[0]> = {},
): void {
  render(
    <LayoutDatabaseCards
      anchor={new Date("2026-03-01T12:00:00.000Z")}
      events={[EVENT]}
      grouping={{ facets: ["type"] }}
      layout="list"
      onNavigationChange={() => {}}
      timeZone="UTC"
      tree={{
        query: { days: ["2026-03-01", "2026-03-31"] },
        store: emptyStore(""),
      }}
      valuedAttributes={DERIVED_ATTRIBUTES}
      widths={new Map()}
      {...properties}
    />,
  );
}

describe(LayoutDatabaseCards, () => {
  beforeEach(() => {
    useGroupFacets.mockReset();
    useGroupFacets.mockReturnValue(FACETS);
  });

  it("applies its class name", () => {
    render(
      <LayoutDatabaseCards
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layout-database-cards"
        events={[]}
        grouping={{ facets: [] }}
        layout="list"
        onNavigationChange={() => {}}
        timeZone="UTC"
        tree={null}
        valuedAttributes={[]}
        widths={new Map()}
      />,
    );

    expect(screen.getByTestId("layout-database-cards").className).toBe(
      "layout-database-cards",
    );
  });

  it("stands in for a grouped list until its tree lands", () => {
    useGroupFacets.mockReturnValue({ ...FACETS, groups: null });
    renderList({ tree: null });

    expect(
      screen.getByTestId("layout-database-cards").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByTestId("layout-database-cards-skeleton")).toBeDefined();
  });

  it("opens a group's card on its events' cards, and closes it", () => {
    renderList();
    const heading = screen.getByRole("button", { name: /Aspect/u });

    expect(screen.queryByTestId("event-database-card")).toBeNull();

    fireEvent.click(heading);

    expect(
      within(screen.getByTestId("heading-item")).getByTestId(
        "event-database-card",
      ).textContent,
    ).toContain("Mars Conjunct Venus");

    fireEvent.click(heading);

    expect(screen.queryByTestId("event-database-card")).toBeNull();
  });

  it("lists an ungrouped page's events as cards, with the columns picked", () => {
    renderList({ columns: ["name", "end"], grouping: { facets: [] } });

    expect(screen.queryByTestId("heading-item")).toBeNull();
    expect(
      screen.getAllByRole("term").map((term) => term.textContent),
    ).toStrictEqual(["End"]);
  });

  it("offers to read a failed group again", () => {
    useGroupFacets.mockReturnValue({ ...FACETS, error: new Error("Down") });
    renderList();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(FACETS.retry).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });
});
