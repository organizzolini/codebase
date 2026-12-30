import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { AttributeRow } from "./attribute-row";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

// 🔐 Private Constants

const ROW: AttributeRowModel = {
  attribute: {
    ...BARE_ATTRIBUTE,
    name: "Shape",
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
  beforeEach(() => {
    cleanup();
  });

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

  it("keeps its facts on its name's line, its note having the width", () => {
    render(
      createElement(AttributeRow, {
        onOpen: vi.fn<() => void>(),
        onTick: vi.fn<() => void>(),
        row: { ...ROW, beneath: 3, place: 1 },
        view: VIEW,
      }),
    );

    expect(screen.getByTestId("row-facts").parentElement).toBe(
      screen.getByText("Shape").parentElement,
    );
  });

  it("stacks its icon on its box, and what is picked beneath on its arrow", () => {
    render(
      createElement(AttributeRow, {
        icon: "Icon",
        onOpen: vi.fn<() => void>(),
        onTick: vi.fn<() => void>(),
        row: { ...ROW, beneath: 3 },
        view: VIEW,
      }),
    );

    const count = screen.getByTestId("picked-count");
    const item = screen.getByRole("treeitem", { name: "Shape" });

    expect(count.parentElement).toBe(item.lastElementChild);
    expect(count.nextElementSibling?.tagName).toBe("svg");
    expect(item.firstElementChild?.firstElementChild?.textContent).toBe("Icon");
    expect(
      item.firstElementChild?.contains(
        screen.getByTestId("query-option-check"),
      ),
    ).toBe(true);
    expect(item.getAttribute("aria-describedby")).toContain(count.id);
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
            ...BARE_ATTRIBUTE,
            name: "Red",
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

  it.each([
    [4, ""],
    [3, "Grouping limit reached: levels 3."],
  ])("counts a root's levels against a limit of %i", (limit, reason) => {
    render(
      createElement(AttributeRow, {
        onOpen: vi.fn<() => void>(),
        onTick: vi.fn<() => void>(),
        row: {
          ...ROW,
          attribute: { ...ROW.attribute, name: "Look", slug: "look" },
          box: "off",
          path: ["look"],
          trail: undefined,
        },
        view: { ...VIEW, limits: { groupingLevels: limit }, strip: "group" },
      }),
    );

    expect(screen.getByRole("treeitem").textContent).toBe(`Look${reason}`);
  });
});
