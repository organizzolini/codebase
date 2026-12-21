import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import { QueryOption } from "./query-option";

import type { QueryMenuRow } from "../../../../hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuRowModel } from "../../../../hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { ReactNode } from "react";

const LEAF: QueryMenuRow = {
  depth: 0,
  isBranch: false,
  isExpanded: false,
  node: { label: "Aries", value: "aries" },
  parent: undefined,
};
const MODEL: QueryMenuRowModel = {
  control: undefined,
  counts: undefined,
  ellipsis: undefined,
  isPicked: false,
};

function renderRow(
  properties: Partial<Parameters<typeof QueryOption>[0]> = {},
): ReactNode {
  return (
    <QueryOption
      model={MODEL}
      onPress={vi.fn<() => void>()}
      onToggleOpen={vi.fn<() => void>()}
      row={LEAF}
      {...properties}
    />
  );
}

describe(QueryOption, () => {
  it("applies its class name", () => {
    render(
      <QueryOption
        className="query-option"
        model={MODEL}
        onPress={vi.fn<() => void>()}
        onToggleOpen={vi.fn<() => void>()}
        row={LEAF}
      />,
    );

    expect(screen.getByTestId("query-option").className).toBe("query-option");
  });

  it("draws its parts in a row: control, symbol, name, note and counts", () => {
    render(
      renderRow({
        model: {
          ...MODEL,
          control: { isRadio: false, onToggle: undefined, state: "checked" },
          counts: "3/12",
        },
        row: {
          ...LEAF,
          node: {
            description: "also Benefic",
            icon: <svg data-testid="icon" />,
            label: "Jupiter",
            value: "jupiter",
          },
        },
      }),
    );

    expect(screen.getByTestId("state-box-mark").dataset["state"]).toBe(
      "checked",
    );
    expect(screen.getByTestId("icon")).toBeDefined();
    expect(screen.getByText("Jupiter")).toBeDefined();
    expect(screen.getByText("also Benefic")).toBeDefined();
    expect(screen.getByText("3/12")).toBeDefined();
  });

  it("is mixed when only some of the rows beneath it are picked", () => {
    render(
      renderRow({
        model: {
          ...MODEL,
          control: {
            isRadio: false,
            onToggle: undefined,
            state: "indeterminate",
          },
        },
      }),
    );

    expect(screen.getByRole("treeitem").getAttribute("aria-checked")).toBe(
      "mixed",
    );
    expect(screen.getByTestId("state-box-mark").dataset["state"]).toBe(
      "indeterminate",
    );
  });

  it("is selected when picked", () => {
    render(renderRow({ model: { ...MODEL, isPicked: true } }));

    expect(screen.getByRole("treeitem").getAttribute("aria-selected")).toBe(
      "true",
    );
  });

  it("presses on a click and keeps the search box's focus on a mouse-down", () => {
    const onPress = vi.fn<() => void>();

    render(renderRow({ onPress }));

    const row = screen.getByRole("treeitem");

    expect(fireEvent.mouseDown(row)).toBe(false);

    fireEvent.click(row);

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("presses on Enter or Space when it holds the focus", () => {
    const onPress = vi.fn<() => void>();

    render(renderRow({ onPress }));
    fireEvent.keyDown(screen.getByRole("treeitem"), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("treeitem"), { key: " " });
    fireEvent.keyDown(screen.getByRole("treeitem"), { key: "a" });

    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("is never pressed when disabled", () => {
    const onPress = vi.fn<() => void>();

    render(
      renderRow({
        onPress,
        row: { ...LEAF, node: { ...LEAF.node, disabled: true } },
      }),
    );
    fireEvent.click(screen.getByRole("treeitem"));

    expect(onPress).not.toHaveBeenCalled();
  });

  it("tells its depth and, for a branch, whether it is open", () => {
    render(
      renderRow({
        row: { ...LEAF, depth: 2, isBranch: true, isExpanded: true },
      }),
    );

    const row = screen.getByRole("treeitem");

    expect(row.getAttribute("aria-level")).toBe("3");
    expect(row.getAttribute("aria-expanded")).toBe("true");
  });

  it("opens a branch from its caret without picking it", () => {
    const onPress = vi.fn<() => void>();
    const onToggleOpen = vi.fn<() => void>();

    render(
      renderRow({
        onPress,
        onToggleOpen,
        row: { ...LEAF, isBranch: true },
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Expand Aries" }));

    expect(onToggleOpen).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("marks the row the keyboard's highlight is on", () => {
    render(renderRow({ isHighlighted: true }));

    expect(screen.getByRole("treeitem").dataset["highlighted"]).toBe("true");
  });

  it("offers the ellipsis only given a verb and a branch's picks", () => {
    render(
      renderRow({
        model: {
          ...MODEL,
          ellipsis: {
            onSelect: vi.fn<() => void>(),
            states: {
              children: "unchecked",
              descendants: "unchecked",
              leaves: "unchecked",
            },
          },
        },
        verb: "Group",
      }),
    );

    expect(
      screen.getByRole("button", { name: "Group by tags beneath Aries" }),
    ).toBeDefined();
  });

  describe("with an input", () => {
    const BUTTONS: QueryMenuRowModel = {
      ...MODEL,
      input: {
        kind: "buttons",
        label: "Symbols",
        onValueChange: vi.fn<(value: string) => void>(),
        options: [{ label: "Emojis", value: "emojis" }],
        value: "glyphs",
      },
    };

    it("draws the input beneath the name", () => {
      render(renderRow({ model: BUTTONS }));

      expect(screen.getByTestId("query-option-input")).toBeDefined();
    });

    it("does not press the row when the input is pressed", () => {
      const onPress = vi.fn<() => void>();

      render(renderRow({ model: BUTTONS, onPress }));
      fireEvent.click(screen.getByRole("button", { name: "Emojis" }));
      fireEvent.keyDown(screen.getByRole("button", { name: "Emojis" }), {
        key: " ",
      });

      expect(onPress).not.toHaveBeenCalled();
    });

    it("leaves a press inside the input its default, so the input can take focus", () => {
      render(renderRow({ model: BUTTONS }));

      expect(
        fireEvent.mouseDown(screen.getByRole("button", { name: "Emojis" })),
      ).toBe(true);
    });

    it("still keeps the search box's focus on a press elsewhere in the row", () => {
      render(renderRow({ model: BUTTONS }));

      expect(fireEvent.mouseDown(screen.getByTestId("query-option"))).toBe(
        false,
      );
    });
  });

  describe("with a color input", () => {
    const COLOR: QueryMenuRowModel = {
      ...MODEL,
      input: {
        kind: "color",
        onValueChange: vi.fn<(value: string) => void>(),
        value: "#1b2a5c",
      },
    };

    it("does not press the row, nor hold focus back, for a press in the open picker panel", () => {
      const onPress = vi.fn<() => void>();

      render(renderRow({ model: COLOR, onPress }));
      fireEvent.click(screen.getByRole("button", { name: /Aries/u }));

      const field = screen.getByDisplayValue("1B2A5C");

      onPress.mockClear();

      expect(fireEvent.mouseDown(field)).toBe(true);

      fireEvent.click(field);
      fireEvent.keyDown(field, { key: "Enter" });

      expect(onPress).not.toHaveBeenCalled();
    });
  });

  describe("with a link search", () => {
    it("renders a router link inside a custom className wrapper", async () => {
      const { wrapper } = await createSearchWrapper();

      render(
        <QueryOption
          className="linked-option"
          model={{
            ...MODEL,
            isPicked: true,
            search: {
              filter: EMPTY_EVENT_FILTER,
              group: undefined,
              sort: undefined,
            },
          }}
          onPress={vi.fn<() => void>()}
          onToggleOpen={vi.fn<() => void>()}
          row={LEAF}
        />,
        { wrapper },
      );

      expect(screen.getByTestId("query-option").className).toBe(
        "linked-option",
      );

      const link = await screen.findByRole("link", { name: /Aries/u });

      expect(link.getAttribute("aria-current")).toBe("page");
    });
  });
});
