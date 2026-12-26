import { fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { AttributeRow } from "./attribute-row";

import type { AttributeRowModel } from "../../attribute-menu.types";

// 🔐 Private Constants

const ROW: AttributeRowModel = {
  attribute: {
    isDisabled: false,
    isFilteringRequired: false,
    name: "Shape",
    note: "",
    slug: "shape",
  },
  beneath: undefined,
  blocked: undefined,
  box: "partial",
  isDisabled: false,
  isExpanded: false,
  path: ["look", "shape"],
  place: undefined,
  trail: "Look",
};

describe(AttributeRow, () => {
  it("tells a press from a tick of its box", () => {
    const onOpen = vi.fn<(byKey: boolean) => void>();
    const onTick = vi.fn<() => void>();
    render(createElement(AttributeRow, { onOpen, onTick, row: ROW }));

    const item = screen.getByRole("treeitem", { name: "Shape" });

    expect(item.getAttribute("aria-checked")).toBe("mixed");
    expect(item.textContent).toContain("Look");

    fireEvent.click(screen.getByText("Shape"));
    fireEvent.click(screen.getByTestId("query-option-check"));

    fireEvent.keyDown(item, { key: "Enter" });

    expect(onOpen.mock.calls).toStrictEqual([[false], [true]]);
    expect(onTick).toHaveBeenCalledExactlyOnceWith();
  });
});
