import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { DatabaseCardNodes } from "./database-card-nodes";

import type { DatabaseListNode } from "../../hooks/use-layout-database-cards/use-layout-database-cards.types";

const AT = new Date("2026-03-04T10:00:00.000Z");

/** An event's row, nested once. */
const EVENT: DatabaseListNode = {
  children: [],
  row: {
    depth: 1,
    id: "event",
    kind: "event",
    position: 1,
    record: createEventRecord({
      id: "event",
      name: "Mars Conjunct Venus",
      start: AT,
    }),
  },
};

/** The row that loads more of a group's events. */
const MORE: DatabaseListNode = {
  children: [],
  row: {
    depth: 1,
    groupId: "aspect",
    id: "aspect|more",
    kind: "more",
    next: 100,
    remaining: 150,
    shown: 100,
    total: 250,
  },
};

/** The contents of a group that are still loading. */
const PLACEHOLDER: DatabaseListNode = {
  children: [],
  row: {
    contents: "events",
    depth: 1,
    id: "aspect|placeholder",
    kind: "placeholder",
  },
};

/** A group's row, holding rows once open. */
function group(
  expanded: boolean,
  children: DatabaseListNode[],
): DatabaseListNode {
  return {
    children,
    row: {
      columnCounts: [],
      depth: 0,
      expanded,
      id: "aspect",
      kind: "group",
      node: {
        children: [],
        count: 1250,
        events: [],
        id: "aspect",
        key: "aspect",
        label: "Aspect",
        level: 0,
      },
    },
  };
}

/** Draws nodes, and gives the handlers they call. */
function renderNodes(
  nodes: readonly DatabaseListNode[],
  properties: Partial<Parameters<typeof DatabaseCardNodes>[0]> = {},
): Pick<Parameters<typeof DatabaseCardNodes>[0], "onMore" | "onToggle"> {
  const handlers = {
    onMore: vi.fn<(listId: string, shown: number) => void>(),
    onToggle: vi.fn<(id: string) => void>(),
  };

  render(
    <DatabaseCardNodes
      columns={[{ id: "name", kind: "name", label: "Name" }]}
      facetIcons={[]}
      layout="list"
      nodeColors={undefined}
      nodes={nodes}
      timeZone="UTC"
      widths={new Map()}
      {...handlers}
      {...properties}
    />,
  );

  return handlers;
}

describe(DatabaseCardNodes, () => {
  it("applies its class name", () => {
    render(
      <DatabaseCardNodes
        className="database-card-nodes"
        columns={[]}
        facetIcons={[]}
        layout="list"
        nodeColors={undefined}
        nodes={[]}
        onMore={() => {}}
        onToggle={() => {}}
        timeZone="UTC"
        widths={new Map()}
      />,
    );

    expect(screen.getByTestId("database-card-nodes").className).toBe(
      "database-card-nodes",
    );
  });

  it("heads a closed group's card with its name and count, and opens it when pressed", () => {
    const { onToggle } = renderNodes([group(false, [])]);
    const heading = screen.getByRole("button", { name: /Aspect/u });

    expect(heading.getAttribute("aria-expanded")).toBe("false");
    expect(heading.textContent).toContain("1,250");

    fireEvent.click(heading);

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("aspect");
  });

  it("nests an open group's events in its card", () => {
    renderNodes([group(true, [EVENT])]);

    expect(
      within(screen.getByTestId("heading-item")).getByText(
        "Mars Conjunct Venus",
      ),
    ).toBeDefined();
  });

  it("tints a group's card by its color", () => {
    renderNodes([group(false, [])], {
      nodeColors: new Map([["aspect", "red"]]),
    });

    expect(
      screen
        .getByTestId("heading-item")
        .querySelector<HTMLElement>("[data-slot=card]")
        ?.getAttribute("style"),
    ).toContain("red");
  });

  it("asks for more of the list its button is in", () => {
    const { onMore } = renderNodes([group(true, [EVENT, MORE])]);

    fireEvent.click(screen.getByRole("button", { name: /load 100 more/u }));

    expect(onMore).toHaveBeenCalledExactlyOnceWith("aspect", 100);
  });

  it("packs a grid's groups, and the events in them, into columns", () => {
    renderNodes([group(true, [EVENT, MORE])], { layout: "grid" });
    const [groups, events] = screen.getAllByRole("list");

    expect(groups?.dataset["masonry"]).toBe("");
    expect(events?.dataset["masonry"]).toBe("");
    // What loads more is beneath the columns, not a card in one of them.
    expect(events?.textContent).not.toContain("more");
  });

  it("stands in for contents still loading", () => {
    renderNodes([group(true, [PLACEHOLDER])]);

    expect(screen.getByRole("status", { name: "Loading" })).toBeDefined();
  });

  it("keeps a group's width under its id", () => {
    renderNodes([group(false, [])], {
      layout: "grid",
      widths: new Map([["aspect", 2]]),
    });

    expect(screen.getByRole("listitem").dataset["width"]).toBe("2");
  });
});
