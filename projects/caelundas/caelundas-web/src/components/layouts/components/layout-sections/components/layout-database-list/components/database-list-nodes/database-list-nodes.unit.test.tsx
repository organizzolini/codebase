import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DatabaseListNodes } from "./database-list-nodes";

import type { DatabaseListNode } from "../../hooks/use-layout-database-list/use-layout-database-list.types";

const AT = new Date("2026-03-04T10:00:00.000Z");

/** An event's row, nested once. */
const EVENT: DatabaseListNode = {
  children: [],
  row: {
    depth: 1,
    id: "event",
    kind: "event",
    position: 1,
    record: {
      attributes: [],
      color: null,
      durationMinutes: 0,
      end: AT,
      id: "event",
      name: "Mars Conjunct Venus",
      note: "",
      start: AT,
      timezone: "UTC",
    },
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
  properties: Partial<Parameters<typeof DatabaseListNodes>[0]> = {},
): Pick<Parameters<typeof DatabaseListNodes>[0], "onMore" | "onToggle"> {
  const handlers = {
    onMore: vi.fn<(listId: string, shown: number) => void>(),
    onToggle: vi.fn<(id: string) => void>(),
  };

  render(
    <DatabaseListNodes
      columns={[{ id: "name", kind: "name", label: "Name" }]}
      levelIcons={[]}
      nodeColors={undefined}
      nodes={nodes}
      timeZone="UTC"
      {...handlers}
      {...properties}
    />,
  );

  return handlers;
}

describe(DatabaseListNodes, () => {
  it("applies its class name", () => {
    render(
      <DatabaseListNodes
        className="database-list-nodes"
        columns={[]}
        levelIcons={[]}
        nodeColors={undefined}
        nodes={[]}
        onMore={() => {}}
        onToggle={() => {}}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("database-list-nodes").className).toBe(
      "database-list-nodes",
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

  it("stands in for contents still loading", () => {
    renderNodes([group(true, [PLACEHOLDER])]);

    expect(screen.getByRole("status", { name: "Loading" })).toBeDefined();
  });
});
