import { fireEvent, render, screen } from "@testing-library/react";
import { use } from "react";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { emptyStore } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import { LayoutGroupsContext } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider";

import { LayoutDatabaseTable } from "./layout-database-table";

import type {
  CalendarEventRecord,
  LoadedGroup,
  PageData,
} from "../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { useGroupLevels as UseGroupLevels } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import type { UseGroupLevelsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { LayoutGroupsValue } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { ReactNode } from "react";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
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

// The levels are mocked, so what the load read for them is only that there was a tree.
const LOADED_TREE: GroupTree = {
  query: { days: ["2026-03-01", "2026-03-31"] },
  store: emptyStore(""),
};

const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "ingress",
        name: "Ingress",
        path: "Ingress",
      }),
    ],
  }),
];

function event(
  id: string,
  tag: Readonly<{ id: string; name: string }>,
): CalendarEventRecord {
  const at = new Date("2026-03-04T10:00:00.000Z");

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [{ depth: 1, id: tag.id, name: tag.name, path: tag.name }],
    timezone: "UTC",
  };
}

const FIRST = event("a", { id: "aspect", name: "Aspect" });
const SECOND = event("b", { id: "aspect", name: "Aspect" });
const THIRD = event("c", { id: "ingress", name: "Ingress" });
const EVENTS = [FIRST, SECOND, THIRD];

/** The table rows holding an event, which hold one cell's content for each column. */
function eventRows(): HTMLElement[] {
  return [
    ...new Set(
      screen
        .queryAllByTestId("event-database")
        .flatMap((cell) => cell.closest("tr") ?? []),
    ),
  ];
}

/** The table rows holding a group, which hold one cell's content for each column. */
function groupRows(): HTMLElement[] {
  return [
    ...new Set(
      screen
        .queryAllByTestId("event-group-database")
        .flatMap((cell) => cell.closest("tr") ?? []),
    ),
  ];
}

/**
 * A leaf group the API read, with its first page of events.
 */
function leaf(
  id: string,
  events: readonly CalendarEventRecord[],
  page?: PageData,
): LoadedGroup {
  return {
    children: [],
    columnCounts: [0, events.length, 0, 0],
    count: page?.total ?? events.length,
    events: {
      events: [...events],
      page: page ?? { count: 1, limit: 100, page: 1, total: events.length },
    },
    hasChildren: false,
    id,
    key: id,
    label: id === "/0:aspect" ? "Aspect" : "Ingress",
    level: 0,
  };
}

/**
 * What the levels hold: the groups the API read at the top.
 */
function levels(
  groups: LoadedGroup[],
  loadMoreEvents = vi.fn(),
): UseGroupLevelsResult {
  return {
    error: null,
    expandAll: vi.fn(),
    groups,
    loadMore: vi.fn(),
    loadMoreEvents,
    pages: new Map(),
    retry: vi.fn(),
  };
}

function positions(): string[] {
  return screen
    .getAllByTestId("table-position-pill")
    .map((pill) => pill.textContent);
}

function renderTable(
  properties: Partial<Parameters<typeof LayoutDatabaseTable>[0]> = {},
): void {
  render(
    <LayoutDatabaseTable
      anchor={new Date("2026-03-01T12:00:00.000Z")}
      events={EVENTS}
      facets={FACETS}
      grouping={[]}
      onNavigationChange={() => {}}
      timeZone="UTC"
      tree={LOADED_TREE}
      {...properties}
    />,
  );
}

describe(LayoutDatabaseTable, () => {
  beforeEach(() => {
    useGroupLevels.mockReset();
    useGroupLevels.mockReturnValue(
      levels([leaf("/0:aspect", [FIRST, SECOND]), leaf("/0:ingress", [THIRD])]),
    );
  });

  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("applies its class name", () => {
    render(
      <LayoutDatabaseTable
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layout-database-table"
        events={[]}
        facets={[]}
        grouping={[]}
        onNavigationChange={() => {}}
        timeZone="UTC"
        tree={null}
      />,
    );

    expect(screen.getByTestId("layout-database-table").className).toBe(
      "layout-database-table",
    );
  });

  it("shows the loading state while a grouped table has no tree from the load", () => {
    useGroupLevels.mockReturnValue({ ...levels([]), groups: null });
    renderTable({ grouping: [{ field: "tag:type" }], tree: null });

    expect(
      screen.getByTestId("layout-database-table").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.queryByTestId("calendar-table-body")).toBeNull();
  });

  it("keeps the header out of the scroller, in step with it", () => {
    renderTable();

    const head = screen.getByTestId("table-head-strip");
    const scroller = head.firstElementChild;
    const body = screen.getByTestId("calendar-table-body");

    expect(head.contains(screen.getByTestId("table-column-heads"))).toBe(true);
    expect(body.contains(screen.getByTestId("table-column-heads"))).toBe(false);
    expect(head.querySelectorAll("th[style]")).toHaveLength(4);
    expect(body.querySelectorAll("th[style]")).toHaveLength(4);

    for (const table of [head, body]) {
      const element = table.querySelector("table");

      expect(element?.style.width).toMatch(/^max\(100%, \d+rem\)$/u);
    }

    body.scrollLeft = 24;
    fireEvent.scroll(body);

    expect(scroller?.scrollLeft).toBe(24);
  });

  it("heads the default columns and lists a row for each event", () => {
    renderTable();

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["#", "Name", "Start", "End"]);
    expect(eventRows()).toHaveLength(3);
    expect(screen.queryByTestId("event-group-database")).toBeNull();
  });

  it("heads the columns the link names, in its order", () => {
    renderTable({ columns: ["end", "name"] });

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["#", "End", "Name"]);
  });

  it("opens no group at first, and shows just the headers", () => {
    renderTable({ grouping: [{ field: "tag:type" }] });

    expect(groupRows()).toHaveLength(2);
    expect(eventRows()).toHaveLength(0);
    // The group rows say the counts the API gave, not ones counted from events.
    expect(screen.getAllByTestId("table-group-count")[0]?.textContent).toBe(
      "2 distinct",
    );
    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Group", "Name", "Start", "End"]);
    expect(
      screen
        .getByRole("button", { name: /Aspect/u })
        .getAttribute("aria-expanded"),
    ).toBe("false");
    expect(
      screen
        .getByRole("button", { name: /Ingress/u })
        .getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("opens and closes a group when its header is pressed", () => {
    renderTable({ grouping: [{ field: "tag:type" }] });

    fireEvent.click(screen.getByRole("button", { name: /Aspect/u }));

    expect(eventRows()).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: /Ingress/u }));

    expect(eventRows()).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: /Aspect/u }));

    expect(eventRows()).toHaveLength(1);
  });

  it("shows a group a second table of the same provider opened", () => {
    const properties = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: EVENTS,
      facets: FACETS,
      grouping: [{ field: "tag:type" }],
      onNavigationChange: () => {},
      timeZone: "UTC",
      tree: LOADED_TREE,
    };

    render(
      <LayoutGroupsProvider>
        <LayoutDatabaseTable {...properties} />
        <LayoutDatabaseTable {...properties} />
      </LayoutGroupsProvider>,
    );

    for (const ingress of screen
      .getAllByRole("button", { name: /Ingress/u })
      .slice(0, 1)) {
      fireEvent.click(ingress);
    }

    expect(
      screen
        .getAllByRole("button", { name: /Ingress/u })
        .map((header) => header.getAttribute("aria-expanded")),
    ).toStrictEqual(["true", "true"]);
    // No group opens of itself, so only the Ingress group's one event shows, in each table.
    expect(eventRows()).toHaveLength(2);
  });

  it("titles the days it lists to the toolbar", () => {
    const onNavigationChange = vi.fn();

    renderTable({ onNavigationChange });

    expect(onNavigationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });

  it("has no Show later button, as the table pages by group and not by date", () => {
    renderTable();

    expect(screen.queryByRole("button", { name: "Show later" })).toBeNull();
  });

  describe("a page the API cut", () => {
    const many = Array.from({ length: 250 }, (_value, index) =>
      event(`m${String(index)}`, { id: "aspect", name: "Aspect" }),
    );
    const shared: { current: LayoutGroupsValue | undefined } = {
      current: undefined,
    };

    function Reader(): null {
      shared.current = use(LayoutGroupsContext);

      return null;
    }

    function tree(
      events: readonly CalendarEventRecord[],
      extra: Partial<Parameters<typeof LayoutDatabaseTable>[0]> = {},
    ): ReactNode {
      return (
        <LayoutGroupsProvider>
          <Reader />
          <LayoutDatabaseTable
            anchor={new Date("2026-03-01T12:00:00.000Z")}
            events={events}
            facets={FACETS}
            grouping={[]}
            onNavigationChange={() => {}}
            timeZone="UTC"
            tree={LOADED_TREE}
            {...extra}
          />
        </LayoutGroupsProvider>
      );
    }

    it("shows every event of an ungrouped page, numbered from where the page starts", () => {
      render(tree(many, { firstPosition: 301 }));

      expect(eventRows()).toHaveLength(250);
      expect(screen.queryByTestId("table-more-row")).toBeNull();
      expect(positions().slice(0, 2)).toStrictEqual(["301", "302"]);
      expect(positions().at(-1)).toBe("550");
    });

    it("numbers an ungrouped page from 1 without a first position", () => {
      render(tree(many));

      expect(positions().slice(0, 2)).toStrictEqual(["1", "2"]);
    });

    it("shows a page of a group's events and asks for the next page of them when pressed", () => {
      const loadMoreEvents = vi.fn();

      useGroupLevels.mockReturnValue(
        levels(
          [
            leaf("/0:aspect", many.slice(0, 100), {
              count: 3,
              limit: 100,
              page: 1,
              total: 250,
            }),
          ],
          loadMoreEvents,
        ),
      );
      render(tree(many, { grouping: [{ field: "tag:type" }] }));
      fireEvent.click(screen.getByRole("button", { name: /Aspect/u }));

      expect(eventRows()).toHaveLength(100);

      fireEvent.click(
        screen
          .getByTestId("table-more-row")
          .querySelector("button") as HTMLElement,
      );

      expect(loadMoreEvents).toHaveBeenCalledExactlyOnceWith("/0:aspect");
    });

    it("draws from the tree the load read, whatever the link's own columns and days say", () => {
      const grouping = [{ field: "tag:type" }];
      const { rerender } = render(tree(many, { grouping }));

      rerender(
        tree(many, { columns: ["name"], grouping, lastDay: "2026-03-29" }),
      );

      expect(
        useGroupLevels.mock.calls.every(([given]) => given === LOADED_TREE),
      ).toBe(true);
    });

    it("lists only the groups the API read", () => {
      useGroupLevels.mockReturnValue(levels([leaf("/0:aspect", [FIRST])]));
      render(tree([], { grouping: [{ field: "tag:type" }] }));

      expect(
        screen.getAllByRole("button", { name: /Aspect|Ingress/u }),
      ).toHaveLength(1);
    });
  });
});
