import { fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { indexAttributes } from "../attribute-index/attribute-index.utilities";

import { AttributeRow } from "./attribute-row";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";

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

const VIEW: AttributeView = {
  either: undefined,
  failed: new Set(),
  index: indexAttributes(SAMPLE_ATTRIBUTES),
  limits: { filterNodes: 2 },
  loading: new Set(),
  picked: new Set(),
  places: new Map(),
  query: { display: [], layout: "table" },
  strip: "filter",
};

describe(AttributeRow, () => {
  it("tells a press from a tick of its box", () => {
    const onOpen = vi.fn<(byKey: boolean) => void>();
    const onTick = vi.fn<() => void>();
    render(
      createElement(AttributeRow, { onOpen, onTick, row: ROW, view: VIEW }),
    );

    const item = screen.getByRole("treeitem", { name: "Shape" });

    expect(item.getAttribute("aria-checked")).toBe("mixed");
    expect(item.textContent).toContain("Look");

    fireEvent.click(screen.getByText("Shape"));
    fireEvent.click(screen.getByTestId("query-option-check"));

    fireEvent.keyDown(item, { key: "Enter" });

    expect(onOpen.mock.calls).toStrictEqual([[false], [true]]);
    expect(onTick).toHaveBeenCalledExactlyOnceWith();
  });

  it.each([
    [3, ""],
    [1, "Filter limit reached: 1 parts."],
  ])("says why a limit of %i refuses it", (filterNodes, reason) => {
    render(
      createElement(AttributeRow, {
        onOpen: vi.fn<() => void>(),
        onTick: vi.fn<() => void>(),
        row: {
          attribute: {
            isDisabled: false,
            isFilteringRequired: false,
            name: "Red",
            note: "",
            slug: "red",
          },
          beneath: undefined,
          blocked: undefined,
          box: "off",
          isDisabled: false,
          isExpanded: undefined,
          path: ["look", "color", "red"],
          place: undefined,
          trail: undefined,
        },
        view: { ...VIEW, limits: { filterNodes } },
      }),
    );

    expect(screen.getByRole("treeitem").textContent).toBe(`Red${reason}`);
    expect(screen.getByRole("treeitem").getAttribute("aria-disabled")).toBe(
      reason === "" ? null : "true",
    );
  });
});
