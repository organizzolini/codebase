import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { indexAttributes } from "../attribute-index/attribute-index.utilities";

import { LimitedRow } from "./limited-row";

import type { AttributeView } from "../../attribute-menu.types";

// 🔐 Private Constants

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

describe(LimitedRow, () => {
  it.each([
    [3, ""],
    [1, "Filter limit reached: 1 parts."],
  ])("says why a limit of %i refuses it", (filterNodes, reason) => {
    render(
      createElement(LimitedRow, {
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
