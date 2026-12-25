import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { indexAttributes } from "../attribute-index/attribute-index.utilities";

import { AttributeResults } from "./attribute-results";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";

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

describe(AttributeResults, () => {
  it("points to the highlighted match", () => {
    const row: AttributeRowModel = {
      attribute: {
        isDisabled: false,
        isFilteringRequired: false,
        name: "Round",
        note: "",
        slug: "round",
      },
      beneath: undefined,
      blocked: undefined,
      box: "off",
      isDisabled: false,
      isExpanded: undefined,
      path: ["look", "shape", "round"],
      place: undefined,
      trail: "Look › Shape",
    };
    render(
      createElement(AttributeResults, {
        actions: {
          onBack: vi.fn<() => void>(),
          onLost: vi.fn<() => void>(),
          onOpen: vi.fn<() => void>(),
          onTick: vi.fn<() => void>(),
        },
        highlighted: 0,
        id: "found",
        rows: [row],
        view: VIEW,
      }),
    );

    expect(screen.getByRole("treeitem").id).toBe("found-look-shape-round");
    expect(screen.getByRole("treeitem").dataset["highlighted"]).toBe("true");
  });
});
