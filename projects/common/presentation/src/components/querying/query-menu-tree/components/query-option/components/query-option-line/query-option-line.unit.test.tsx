import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { QueryMenuPopover } from "../../../../../query-strip/components/query-menu-popover/query-menu-popover";
import { QueryMenuTree } from "../../../../query-menu-tree";

import { QueryOptionLine } from "./query-option-line";

import type {
  QueryMenuNode,
  QueryOptionTree,
} from "../../../../query-menu-tree.types";
import type { ReactElement } from "react";

const NODE = { label: "One", note: "First", value: "one" };

const TREE: QueryOptionTree = {
  active: undefined,
  isBlocked: () => false,
  multiple: true,
  onCheck: vi.fn<QueryOptionTree["onCheck"]>(),
  onFocus: vi.fn<QueryOptionTree["onFocus"]>(),
  onKeyDown: vi.fn<QueryOptionTree["onKeyDown"]>(),
  onPress: vi.fn<QueryOptionTree["onPress"]>(),
  picked: [],
};

const onSize = vi.fn<(value: string) => void>();

const NODES: readonly QueryMenuNode[] = [
  {
    checkable: "leaves",
    children: [
      { label: "Plain", value: "plain" },
      {
        input: {
          kind: "buttons",
          label: "Size choices",
          onValueChange: onSize,
          options: [
            { label: "Small", value: "small" },
            { label: "Large", value: "large" },
          ],
          value: "large",
        },
        label: "Size",
        render: createElement("a", { href: "/size" }),
        value: "size",
      },
      {
        input: {
          kind: "slider",
          maximum: 10,
          minimum: 0,
          onValueChange: vi.fn<(value: number) => void>(),
          step: 1,
          value: 4,
        },
        label: "Angle",
        value: "angle",
      },
    ],
    defaultOpen: true,
    label: "All",
    value: "all",
  },
];

/** The row a label names. */
function row(name: string): HTMLElement {
  return screen.getByRole("treeitem", { name });
}

/** A leaf's line, counting one of two. */
function toLine(
  node: QueryMenuNode,
  state: { active?: string; isBlocked?: boolean } = {},
): ReactElement {
  return (
    <QueryOptionLine
      counts="1/2"
      isBlocked={state.isBlocked ?? false}
      labelId="name"
      menu={{
        ellipsis: undefined,
        isOpen: false,
        openFromKey: () => false,
        setOpen: vi.fn<(open: boolean) => void>(),
      }}
      render={undefined}
      row={{
        depth: 0,
        isBranch: false,
        isExpanded: false,
        key: "one",
        node,
        parent: undefined,
      }}
      tree={{ ...TREE, active: state.active }}
      checked
    />
  );
}

describe(QueryOptionLine, () => {
  it("draws a leaf's mark and name under its class name", () => {
    render(
      <QueryOptionLine
        className="query-option-line"
        counts={undefined}
        isBlocked={false}
        labelId="name"
        menu={{
          ellipsis: undefined,
          isOpen: false,
          openFromKey: () => false,
          setOpen: vi.fn<(open: boolean) => void>(),
        }}
        render={undefined}
        row={{
          depth: 0,
          isBranch: false,
          isExpanded: false,
          key: "one",
          node: { label: "One", value: "one" },
          parent: undefined,
        }}
        tree={TREE}
        checked
      />,
    );

    expect(
      screen
        .getByTestId("query-option-line")
        .classList.contains("query-option-line"),
    ).toBe(true);
    expect(screen.getByText("One").id).toBe("name");
    expect(screen.getByTestId("query-option-check")).toHaveProperty(
      "dataset.state",
      "checked",
    );
  });

  it("draws the name, note and count", () => {
    render(toLine(NODE));

    expect(screen.getByText("One").id).toBe("name");
    expect(screen.getByTestId("query-option-note").textContent).toBe("First");
    expect(screen.getByTestId("query-option-counts").textContent).toBe("1/2");
  });

  it("draws trailing text in place of the count", () => {
    render(toLine({ ...NODE, trailing: "new" }));

    expect(screen.getByTestId("query-option-trailing").textContent).toBe("new");
    expect(screen.queryByTestId("query-option-counts")).toBeNull();
  });

  it("puts an input in the tab order only while its row is active, inert when blocked", () => {
    const input = {
      kind: "buttons",
      label: "Size",
      onValueChange: vi.fn<(value: string) => void>(),
      options: [{ label: "Small", value: "small" }],
      value: "small",
    } as const;
    const { rerender } = render(toLine({ ...NODE, input }));
    const button = screen.getByRole("button", { name: "Small" });

    expect(button.tabIndex).toBe(-1);

    rerender(toLine({ ...NODE, input }, { active: "one", isBlocked: true }));

    expect(button.tabIndex).toBe(0);
    expect(screen.getByTestId("query-option-input").hasAttribute("inert")).toBe(
      true,
    );
  });

  describe("in a tree", () => {
    it("takes the box's place, and its row is never picked or counted", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      render(
        <QueryMenuTree
          items={NODES}
          limit={{ blocks: () => true, reason: "Full" }}
          onValueChange={onValueChange}
          value={["plain"]}
          verb="Filter"
          multiple
        />,
      );

      expect(row("Size").getAttribute("aria-checked")).toBeNull();
      expect(row("Size").querySelector('[data-slot="checkbox"]')).toBeNull();
      expect(screen.queryByRole("link")).toBeNull();
      expect(row("All").getAttribute("aria-checked")).toBe("true");
      expect(screen.getByTestId("query-option-counts").textContent).toBe("1/1");
      expect(screen.queryByText("Full")).toBeNull();

      fireEvent.click(row("Size"));
      fireEvent.click(screen.getByRole("button", { name: "Small" }));

      expect(onSize).toHaveBeenCalledExactlyOnceWith("small");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("is found by search", () => {
      render(
        <QueryMenuTree
          items={NODES}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={[]}
          multiple
        />,
      );

      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "angle" },
      });

      expect(row("Angle")).toBeDefined();
      expect(screen.getByRole("slider", { hidden: true })).toBeDefined();
    });

    it("is entered with Enter and left with Escape", () => {
      const onEscape = vi.fn<() => void>();
      document.addEventListener("keydown", onEscape);
      render(
        <QueryMenuTree
          items={NODES}
          multiple={false}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={[]}
        />,
      );
      const size = row("Size");
      size.focus();

      expect(size.getAttribute("aria-selected")).toBeNull();

      fireEvent.keyDown(size, { key: "Enter" });

      const picked = screen.getByRole("button", { name: "Large" });

      expect(document.activeElement).toBe(picked);

      fireEvent.keyDown(picked, { key: "ArrowDown" });

      expect(document.activeElement).toBe(picked);

      onEscape.mockClear();
      fireEvent.keyDown(picked, { key: "Escape" });

      expect(document.activeElement).toBe(size);
      expect(onEscape).not.toHaveBeenCalled();

      document.removeEventListener("keydown", onEscape);
    });

    it("moves the tab stop to the row whose control takes focus", () => {
      render(
        <QueryMenuTree
          items={NODES}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={[]}
          multiple
        />,
      );
      const slider = screen.getByRole("slider", { hidden: true });

      expect(slider.tabIndex).toBe(-1);

      fireEvent.focusIn(slider);

      expect(row("Angle").tabIndex).toBe(0);
      expect(slider.tabIndex).toBe(0);
    });

    it("keeps a popover menu open when Escape leaves it", async () => {
      render(
        <QueryMenuPopover
          closeOnPick={false}
          menu={{
            items: NODES,
            multiple: true,
            onValueChange: vi.fn<(value: string[]) => void>(),
            value: [],
          }}
          title="View"
          trigger={<button type="button">View</button>}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "View" }));
      const size = await screen.findByRole("treeitem", { name: "Size" });

      fireEvent.keyDown(size, { key: "Enter" });
      fireEvent.keyDown(screen.getByRole("button", { name: "Large" }), {
        key: "Escape",
      });

      expect(document.activeElement).toBe(size);
      expect(screen.getByRole("tree")).toBeDefined();

      fireEvent.keyDown(size, { key: "Escape" });

      await waitFor(() => {
        expect(screen.queryByRole("tree")).toBeNull();
      });
    });
  });
});
