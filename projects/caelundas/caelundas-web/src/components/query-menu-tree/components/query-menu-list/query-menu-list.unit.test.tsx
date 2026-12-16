import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QueryMenuList } from "./query-menu-list";

import type { QueryMenuRow } from "../../hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuTreeModel } from "../../hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { ReactNode } from "react";

const ROWS: QueryMenuRow[] = [
  {
    depth: 0,
    isBranch: false,
    isExpanded: false,
    node: { label: "Mars", value: "mars" },
    parent: undefined,
  },
  {
    depth: 0,
    isBranch: false,
    isExpanded: false,
    node: { label: "Moon", value: "moon" },
    parent: undefined,
  },
];

function createModel(): QueryMenuTreeModel {
  return {
    keep: () => true,
    modelOf: () => ({
      control: undefined,
      counts: undefined,
      ellipsis: undefined,
      isPicked: false,
    }),
    pressRow: vi.fn<(row: QueryMenuRow, toggleOpen: () => void) => void>(),
  };
}

function renderList(
  properties: Partial<Parameters<typeof QueryMenuList>[0]> = {},
): ReactNode {
  return (
    <QueryMenuList
      highlighted={undefined}
      model={createModel()}
      onHighlight={vi.fn<(value: string) => void>()}
      onToggleBranch={vi.fn<(value: string) => void>()}
      rows={ROWS}
      multiple
      {...properties}
    />
  );
}

describe(QueryMenuList, () => {
  const scrollIntoView = vi.fn<(options: ScrollIntoViewOptions) => void>();

  beforeEach(() => {
    scrollIntoView.mockClear();
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
      writable: true,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  it("applies its class name", () => {
    render(
      <QueryMenuList
        className="query-menu-list"
        highlighted={undefined}
        model={createModel()}
        onHighlight={vi.fn<(value: string) => void>()}
        onToggleBranch={vi.fn<(value: string) => void>()}
        rows={ROWS}
        multiple
      />,
    );

    expect(screen.getByTestId("query-menu-list").className).toBe(
      "query-menu-list",
    );
  });

  it("draws a row for each of its rows", () => {
    render(renderList());

    expect(screen.getAllByRole("treeitem")).toHaveLength(2);
  });

  it("says when there is no row", () => {
    render(renderList({ rows: [] }));

    expect(screen.getByText("No results")).toBeDefined();
  });

  it("scrolls the highlighted row into view, nearest", () => {
    const { rerender } = render(renderList());

    expect(scrollIntoView).not.toHaveBeenCalled();

    rerender(renderList({ highlighted: "moon" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    expect(scrollIntoView.mock.contexts.at(-1)).toBe(
      screen.getByRole("treeitem", { name: /Moon/ }),
    );
  });

  it("reports the row hovered", () => {
    const onHighlight = vi.fn<(value: string) => void>();

    render(renderList({ onHighlight }));
    fireEvent.mouseEnter(screen.getByRole("treeitem", { name: /Mars/ }));

    expect(onHighlight).toHaveBeenCalledWith("mars");
  });
});
