import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";

import { useStripDrawing } from "./use-strip-drawing";

describe(useStripDrawing, () => {
  it("draws a strip's query with a name for each of its facets", () => {
    const { drawStrip } = renderHook(() => useStripDrawing()).result.current;
    const { attributes, index, names, query } = drawStrip(
      {
        attributes: SAMPLE_ATTRIBUTES,
        displays: [],
        layouts: [],
        views: [],
      },
      {
        display: [],
        filtering: {
          rules: [{ field: "color", operator: "IS", values: ["red"] }],
        },
        layout: "table",
      },
      "filter",
    );

    expect(names).toHaveLength(1);
    expect(query.filtering?.rules).toHaveLength(1);
    expect(index.attributes.size).toBeGreaterThan(0);
    expect(attributes.length).toBeGreaterThan(0);
  });
});
