import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { AttributeTree } from "./attribute-tree";

import type {
  AttributeRowActions,
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

// 🔐 Private Constants

const VIEW: AttributeView = {
  either: undefined,
  failed: new Set(),
  index: indexAttributes([]),
  limits: undefined,
  loading: new Set(),
  picked: new Set(),
  places: new Map(),
  query: { display: [], layout: "table" },
  strip: "filter",
};

const toRow = (slug: string): AttributeRowModel => ({
  attribute: {
    ...BARE_ATTRIBUTE,
    name: slug,
    slug,
  },
  beneath: undefined,
  blocked: undefined,
  box: "off",
  isDisabled: false,
  isExpanded: undefined,
  path: [slug],
  place: undefined,
  trail: undefined,
});

describe(AttributeTree, () => {
  it("keeps one tab stop, which follows the focus", () => {
    const actions: AttributeRowActions = {
      onBack: vi.fn<() => void>(),
      onLost: vi.fn<() => void>(),
      onOpen: vi.fn<() => void>(),
      onTick: vi.fn<() => void>(),
    };
    render(
      createElement(AttributeTree, {
        actions,
        label: "Shapes",
        rows: [toRow("round"), toRow("square")],
        view: VIEW,
      }),
    );
    const [first, second] = screen.getAllByRole("treeitem");

    if (!first || !second) throw new Error("Two rows were expected");

    expect([first.tabIndex, second.tabIndex]).toStrictEqual([0, -1]);

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });

    expect(document.activeElement).toBe(second);
    expect([first.tabIndex, second.tabIndex]).toStrictEqual([-1, 0]);

    fireEvent.keyDown(second, { ctrlKey: true, key: " " });
    fireEvent.keyDown(second, { key: "ArrowRight" });

    expect(actions.onTick).not.toHaveBeenCalled();
    expect(actions.onOpen).not.toHaveBeenCalled();
  });

  it("draws a row's heading above it, outside the rows", () => {
    render(
      createElement(AttributeTree, {
        actions: {
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick: vi.fn<() => void>(),
        },
        label: "Portions",
        level: 2,
        rows: [toRow("whole"), { ...toRow("first"), heading: "Thirds" }],
        view: VIEW,
      }),
    );

    const heading = screen.getByTestId("query-menu-heading");

    expect(heading.textContent).toBe("Thirds");
    expect(heading.nextElementSibling).toBe(
      screen.getAllByRole("treeitem").at(1),
    );
  });

  it("retries from the row that stands for none, or goes back", () => {
    const actions: AttributeRowActions = {
      onBack: vi.fn<() => void>(),
      onLost: vi.fn<() => void>(),
      onOpen: vi.fn<() => void>(),
      onTick: vi.fn<() => void>(),
    };
    const onRetry = vi.fn<() => void>();
    render(
      createElement(AttributeTree, {
        actions,
        label: "Sizes",
        level: 2,
        rows: [],
        status: { onRetry, text: "Failed" },
        view: VIEW,
      }),
    );
    const failed = screen.getByRole("treeitem", { name: "Failed" });

    for (const key of ["Enter", " ", "a"]) fireEvent.keyDown(failed, { key });

    expect(onRetry).toHaveBeenCalledTimes(2);
    expect(actions.onBack).not.toHaveBeenCalled();

    fireEvent.keyDown(failed, { key: "ArrowLeft" });

    expect(actions.onBack).toHaveBeenCalledExactlyOnceWith(1);
  });
});
