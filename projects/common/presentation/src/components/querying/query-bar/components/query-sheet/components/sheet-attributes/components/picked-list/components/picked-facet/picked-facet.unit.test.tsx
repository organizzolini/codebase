import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { PickedFacet } from "./picked-facet";

import type { PickedFacetProperties } from "./picked-facet";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

const show = (properties: Partial<PickedFacetProperties>): void => {
  render(
    <PickedFacet
      className="picked-facet"
      index={INDEX}
      onChange={vi.fn<() => void>()}
      onOnly={vi.fn<() => void>()}
      onOr={vi.fn<() => void>()}
      onRemove={vi.fn<() => void>()}
      onValues={vi.fn<() => void>()}
      pick={{ at: 0, either: undefined, field: "look", key: "look" }}
      query={{ display: [], grouping: { facets: ["look"] }, layout: "table" }}
      strip="group"
      {...properties}
    />,
  );
};

describe(PickedFacet, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name and numbers a facet", () => {
    show({});

    const facet = screen.getByTestId("picked-facet");

    expect(facet.className).toContain("picked-facet");
    expect(facet.textContent).toBe("1look (4)");
  });

  it("collapses and expands the facet it is", () => {
    const onCollapseAll = vi.fn<(level: number) => void>();
    const onExpandAll = vi.fn<(level: number) => void>();
    show({ onCollapseAll, onExpandAll });

    fireEvent.click(screen.getByRole("button", { name: "look (4)" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Collapse all" }));
    fireEvent.click(screen.getByRole("button", { name: "look (4)" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Expand all" }));

    expect(onCollapseAll).toHaveBeenCalledWith(0);
    expect(onExpandAll).toHaveBeenCalledWith(0);
  });

  it("gives a filter's values to press", () => {
    const onValues = vi.fn<() => void>();
    show({
      onValues,
      pick: { at: 0, either: "a", field: "color", key: "color" },
      query: {
        display: [],
        filtering: {
          rules: [{ either: "a", field: "color", operator: "ANY", values: [] }],
        },
        layout: "table",
      },
      strip: "filter",
    });

    fireEvent.click(screen.getByRole("button", { name: "color: Values" }));

    expect(onValues).toHaveBeenCalledWith("a", "color");
  });

  it.each(["ascending", "descending"] as const)(
    "says a facet sorts %s",
    (said) => {
      const order = said === "ascending" ? "ASCENDING" : "DESCENDING";
      show({
        query: {
          display: [],
          layout: "table",
          sorting: { facets: [{ field: "look", order }] },
        },
        strip: "sort",
      });

      expect(screen.getByText(said)).toBeDefined();
    },
  );
});
