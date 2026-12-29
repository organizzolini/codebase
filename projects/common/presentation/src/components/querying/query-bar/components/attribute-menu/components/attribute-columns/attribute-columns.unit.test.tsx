import { render, renderHook, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { AttributeColumns } from "./attribute-columns";

import type { AttributeView } from "../../attribute-menu.types";
import type { ReactElement } from "react";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

// 🔐 Private Constants

const VIEW: AttributeView = {
  either: undefined,
  failed: new Set(),
  index: indexAttributes(SAMPLE_ATTRIBUTES),
  limits: undefined,
  loading: new Set(),
  picked: new Set(),
  places: new Map(),
  query: { display: [], layout: "table" },
  strip: "filter",
};

const ACTIONS = {
  onBack: vi.fn<() => void>(),
  onLost: vi.fn<() => void>(),
  onOpen: vi.fn<() => void>(),
  onTick: vi.fn<() => void>(),
};

describe(AttributeColumns, () => {
  it("starts from the first column, then scrolls to the one just opened", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(768);
    const draw = (open: readonly string[]): ReactElement =>
      createElement(AttributeColumns, {
        actions: ACTIONS,
        id: "columns",
        label: "Filter by",
        onChange: vi.fn<() => void>(),
        open,
        renderValuePanel: renderSampleValuePanel,
        view: VIEW,
      });
    const { rerender } = render(draw(["look"]));

    expect(screen.getByTestId("attribute-columns").scrollLeft).toBe(0);

    rerender(draw(["look", "color"]));

    expect(screen.getByTestId("attribute-columns").scrollLeft).toBe(768);
  });

  it("draws a column for the roots and each open row", () => {
    render(
      createElement(AttributeColumns, {
        actions: ACTIONS,
        id: "columns",
        label: "Filter by",
        onChange: vi.fn<() => void>(),
        open: ["look", "color"],
        renderValuePanel: renderSampleValuePanel,
        view: VIEW,
      }),
    );

    expect(
      screen.getAllByRole("tree").map((tree) => tree.ariaLabel),
    ).toStrictEqual(["Filter by", "look", "color"]);
  });
});
