import { fireEvent, render, screen } from "@testing-library/react";
import { use } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
  groupKey,
} from "../../../../../testing/calendar/calendar-builders";
import { LayoutGroupsContext } from "../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../../../layout-groups-provider/layout-groups-provider";

import { LayoutDatabaseTable } from "./layout-database-table";

import type { LayoutGroupsValue } from "../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { CalendarEventRecord } from "../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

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
    groups: [[groupKey({ key: tag.id, label: tag.name, path: tag.name })]],
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [{ depth: 1, id: tag.id, name: tag.name, path: tag.name }],
    timezone: "UTC",
  };
}

const EVENTS = [
  event("a", { id: "aspect", name: "Aspect" }),
  event("b", { id: "aspect", name: "Aspect" }),
  event("c", { id: "ingress", name: "Ingress" }),
];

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
      {...properties}
    />,
  );
}

describe(LayoutDatabaseTable, () => {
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
      />,
    );

    expect(screen.getByTestId("layout-database-table").className).toBe(
      "layout-database-table",
    );
  });

  it("keeps the header out of the scroller, in step with it", () => {
    renderTable();

    const head = screen.getByTestId("table-head-strip");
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

    expect(head.scrollLeft).toBe(24);
  });

  it("heads the default columns and lists a row for each event", () => {
    renderTable();

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["#", "Name", "Start", "End"]);
    expect(screen.getAllByTestId("event-database")).toHaveLength(3);
    expect(screen.queryByTestId("event-group-database")).toBeNull();
  });

  it("heads the columns the link names, in its order", () => {
    renderTable({ columns: ["end", "name"] });

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["#", "End", "Name"]);
  });

  it("opens only the first group, and shows just the header of the rest", () => {
    renderTable({ grouping: [{ field: "tag:type" }] });

    expect(screen.getAllByTestId("event-group-database")).toHaveLength(2);
    expect(screen.getAllByTestId("event-database")).toHaveLength(2);
    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Group", "Name", "Start", "End"]);
    expect(
      screen
        .getByRole("button", { name: /Aspect/u })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: /Ingress/u })
        .getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("opens and closes a group when its header is pressed", () => {
    renderTable({ grouping: [{ field: "tag:type" }] });

    fireEvent.click(screen.getByRole("button", { name: /Ingress/u }));

    expect(screen.getAllByTestId("event-database")).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: /Aspect/u }));

    expect(screen.getAllByTestId("event-database")).toHaveLength(1);
  });

  it("shows a group a second table of the same provider opened", () => {
    const properties = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      events: EVENTS,
      facets: FACETS,
      grouping: [{ field: "tag:type" }],
      onNavigationChange: () => {},
      timeZone: "UTC",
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
    expect(screen.getAllByTestId("event-database")).toHaveLength(6);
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
            {...extra}
          />
        </LayoutGroupsProvider>
      );
    }

    it("shows every event of an ungrouped page, numbered from where the page starts", () => {
      render(tree(many, { firstPosition: 301 }));

      expect(screen.getAllByTestId("event-database")).toHaveLength(250);
      expect(screen.queryByTestId("table-more-row")).toBeNull();
      expect(positions().slice(0, 2)).toStrictEqual(["301", "302"]);
      expect(positions().at(-1)).toBe("550");
    });

    it("numbers an ungrouped page from 1 without a first position", () => {
      render(tree(many));

      expect(positions().slice(0, 2)).toStrictEqual(["1", "2"]);
    });

    it("shows a page of a group's events and loads a page more when pressed", () => {
      render(tree(many, { grouping: [{ field: "tag:type" }] }));

      expect(screen.getAllByTestId("event-database")).toHaveLength(100);

      fireEvent.click(
        screen
          .getByTestId("table-more-row")
          .querySelector("button") as HTMLElement,
      );

      expect(screen.getAllByTestId("event-database")).toHaveLength(200);
    });

    it("keeps what a group loaded when it draws again with the same data made anew", () => {
      const grouping = [{ field: "tag:type" }];
      const { rerender } = render(tree(many, { grouping }));

      fireEvent.click(
        screen
          .getByTestId("table-more-row")
          .querySelector("button") as HTMLElement,
      );
      rerender(tree([...many], { grouping }));
      rerender(
        tree(
          many.map((record) => ({ ...record })),
          { grouping },
        ),
      );

      expect(screen.getAllByTestId("event-database")).toHaveLength(200);
    });

    it("starts over when the events really change", () => {
      const grouping = [{ field: "tag:type" }];
      const { rerender } = render(tree(many, { grouping }));

      fireEvent.click(
        screen
          .getByTestId("table-more-row")
          .querySelector("button") as HTMLElement,
      );
      rerender(tree(many.slice(0, 150), { grouping }));

      expect(screen.getAllByTestId("event-database")).toHaveLength(100);
    });

    it("keeps only the groups the API put on the page", () => {
      render(
        tree(
          [
            event("a", { id: "ingress", name: "Ingress" }),
            event("b", { id: "aspect", name: "Aspect" }),
          ],
          {
            grouping: [{ field: "tag:type" }],
            groupOrder: [{ id: "/0:aspect" }],
          },
        ),
      );

      expect(
        screen.getAllByRole("button", { name: /Aspect|Ingress/u }),
      ).toHaveLength(1);
    });
  });
});
