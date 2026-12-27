import { renderHook, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { AttributeResults } from "./attribute-results";

import type { AttributeView } from "../../attribute-menu.types";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const VIEW: AttributeView = {
  either: undefined,
  failed: new Set(),
  index: indexAttributes([
    {
      isDisabled: false,
      isFilteringRequired: false,
      name: "Round",
      note: "",
      slug: "round",
    },
  ]),
  limits: undefined,
  loading: new Set(),
  picked: new Set(),
  places: new Map(),
  query: { display: [], layout: "table" },
  strip: "filter",
};

describe(AttributeResults, () => {
  it("points to the highlighted match", () => {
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
        paths: [{ path: ["look", "shape", "round"], trail: "Look › Shape" }],
        view: VIEW,
      }),
    );

    expect(screen.getByRole("treeitem").id).toBe("found-look-shape-round");
    expect(screen.getByRole("treeitem").dataset["highlighted"]).toBe("true");
  });
});
