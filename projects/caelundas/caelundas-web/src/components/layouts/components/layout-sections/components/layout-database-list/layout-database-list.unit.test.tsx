import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DERIVED_FACETS } from "../../../../../../../testing/calendar/calendar-builders";
import { createEventRecord } from "../../../../../../../testing/calendar/calendar-records";
import { emptyStore } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import { LayoutDatabaseList } from "./layout-database-list";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { useGroupLevels as UseGroupLevels } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import type { UseGroupLevelsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";

vi.hoisted(() => {
  vi.resetModules();
});

const { useGroupLevels } = vi.hoisted(() => ({
  useGroupLevels: vi.fn<typeof UseGroupLevels>(),
}));

vi.mock(
  import("../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels"),
  () => ({ useGroupLevels }),
);

const AT = new Date("2026-03-04T10:00:00.000Z");
const EVENT: CalendarEventRecord = createEventRecord({
  id: "a",
  name: "Mars Conjunct Venus",
  start: AT,
});

/** One group of one event, as the levels hold it. */
const LEVELS: UseGroupLevelsResult = {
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
  properties: Partial<Parameters<typeof LayoutDatabaseList>[0]> = {},
): void {
  render(
    <LayoutDatabaseList
      anchor={new Date("2026-03-01T12:00:00.000Z")}
      events={[EVENT]}
      facets={DERIVED_FACETS}
      grouping={{ levels: ["type"] }}
      onNavigationChange={() => {}}
      timeZone="UTC"
      tree={{
        query: { days: ["2026-03-01", "2026-03-31"] },
        store: emptyStore(""),
      }}
      {...properties}
    />,
  );
}

describe(LayoutDatabaseList, () => {
  beforeEach(() => {
    useGroupLevels.mockReset();
    useGroupLevels.mockReturnValue(LEVELS);
  });

  it("applies its class name", () => {
    render(
      <LayoutDatabaseList
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layout-database-list"
        events={[]}
        facets={[]}
        grouping={{ levels: [] }}
        onNavigationChange={() => {}}
        timeZone="UTC"
        tree={null}
      />,
    );

    expect(screen.getByTestId("layout-database-list").className).toBe(
      "layout-database-list",
    );
  });

  it("stands in for a grouped list until its tree lands", () => {
    useGroupLevels.mockReturnValue({ ...LEVELS, groups: null });
    renderList({ tree: null });

    expect(
      screen.getByTestId("layout-database-list").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByTestId("layout-database-list-skeleton")).toBeDefined();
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
    renderList({ columns: ["name", "end"], grouping: { levels: [] } });

    expect(screen.queryByTestId("heading-item")).toBeNull();
    expect(
      screen.getAllByRole("term").map((term) => term.textContent),
    ).toStrictEqual(["End"]);
  });

  it("offers to read a failed group again", () => {
    useGroupLevels.mockReturnValue({ ...LEVELS, error: new Error("Down") });
    renderList();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(LEVELS.retry).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });
});
