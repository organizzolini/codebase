import { fireEvent, render, screen } from "@testing-library/react";
import { use } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  attributeValue,
  DERIVED_ATTRIBUTES,
  valuedAttribute,
} from "../../../../../../../testing/calendar/calendar-builders";
import { emptyStore } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities";
import { LayoutGroupsContext } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider";

import { LayoutDatabaseTable } from "./layout-database-table";

import type {
  CalendarEventRecord,
  LoadedGroup,
  PageData,
} from "../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { useGroupFacets as UseGroupFacets } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import type { UseGroupFacetsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.types";
import type { LayoutGroupsValue } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { ReactNode } from "react";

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

// The facets are mocked, so what the load read for them is only that there was a tree.
const LOADED_TREE: GroupTree = {
  query: { days: ["2026-03-01", "2026-03-31"] },
  store: emptyStore(""),
};

const VALUED_ATTRIBUTES = [
  ...DERIVED_ATTRIBUTES,
  valuedAttribute({
    id: "type",
    name: "Type",
    values: [
      attributeValue({
        count: 2,
        id: "aspect",
        name: "Aspect",
      }),
      attributeValue({
        count: 1,
        id: "ingress",
        name: "Ingress",
      }),
    ],
  }),
];

function event(
  id: string,
  attribute: Readonly<{ id: string; name: string }>,
): CalendarEventRecord {
  const at = new Date("2026-03-04T10:00:00.000Z");

  return {
    attributes: [
      {
        depth: 1,
        id: attribute.id,
        name: attribute.name,
        names: [attribute.name],
        path: attribute.id,
      },
    ],
    color: null,
    durationMinutes: 0,
    end: at,
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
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

/**
 * What the facets hold: the groups the API read at the top.
 */
function facets(
  groups: LoadedGroup[],
  loadMoreEvents = vi.fn(),
): UseGroupFacetsResult {
  return {
    error: null,
    expandAll: vi.fn(),
    failed: new Set<string>(),
    groups,
    loadMore: vi.fn(),
    loadMoreEvents,
    pages: new Map(),
    retry: vi.fn(),
  };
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
      page: page ?? { count: 1, page: 1, size: 100, total: events.length },
    },
    hasChildren: false,
    id,
    key: id,
    label: id === "/0:aspect" ? "Aspect" : "Ingress",
    level: 0,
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
      grouping={{ facets: [] }}
      onNavigationChange={() => {}}
      timeZone="UTC"
      tree={LOADED_TREE}
      valuedAttributes={VALUED_ATTRIBUTES}
      {...properties}
    />,
  );
}

describe(LayoutDatabaseTable, () => {
  beforeEach(() => {
    useGroupFacets.mockReset();
    useGroupFacets.mockReturnValue(
      facets([leaf("/0:aspect", [FIRST, SECOND]), leaf("/0:ingress", [THIRD])]),
    );
  });

  it("applies its class name", () => {
    render(
      <LayoutDatabaseTable
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layout-database-table"
        events={[]}
        grouping={{ facets: [] }}
        onNavigationChange={() => {}}
        timeZone="UTC"
        tree={null}
        valuedAttributes={[]}
      />,
    );

    expect(screen.getByTestId("layout-database-table").className).toBe(
      "layout-database-table",
    );
  });

  it("shows the loading state while a grouped table has no tree from the load", () => {
    useGroupFacets.mockReturnValue({ ...facets([]), groups: null });
    renderTable({ grouping: { facets: ["type"] }, tree: null });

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
    renderTable({ grouping: { facets: ["type"] } });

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
    renderTable({ grouping: { facets: ["type"] } });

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
      grouping: { facets: ["type"] },
      onNavigationChange: () => {},
      timeZone: "UTC",
      tree: LOADED_TREE,
      valuedAttributes: VALUED_ATTRIBUTES,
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
            grouping={{ facets: [] }}
            onNavigationChange={() => {}}
            timeZone="UTC"
            tree={LOADED_TREE}
            valuedAttributes={VALUED_ATTRIBUTES}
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

      useGroupFacets.mockReturnValue(
        facets(
          [
            leaf("/0:aspect", many.slice(0, 100), {
              count: 3,
              page: 1,
              size: 100,
              total: 250,
            }),
          ],
          loadMoreEvents,
        ),
      );
      render(tree(many, { grouping: { facets: ["type"] } }));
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
      const grouping = { facets: ["type"] };
      const { rerender } = render(tree(many, { grouping }));

      rerender(
        tree(many, { columns: ["name"], grouping, lastDay: "2026-03-29" }),
      );

      expect(
        useGroupFacets.mock.calls.every(([given]) => given === LOADED_TREE),
      ).toBe(true);
    });

    it("lists only the groups the API read", () => {
      useGroupFacets.mockReturnValue(facets([leaf("/0:aspect", [FIRST])]));
      render(tree([], { grouping: { facets: ["type"] } }));

      expect(
        screen.getAllByRole("button", { name: /Aspect|Ingress/u }),
      ).toHaveLength(1);
    });
  });
});
