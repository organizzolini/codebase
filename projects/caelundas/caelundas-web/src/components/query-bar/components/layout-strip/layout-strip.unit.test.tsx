import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { LayoutStrip } from "./layout-strip";

import type { QueryCatalog } from "@codebase/presentation";

const CATALOG: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [{ name: "Table", slug: "table" }],
  limits: { groupingLevels: 16 },
  metrics: [],
  pageSizes: [100, 250],
  sorts: [],
  views: [],
};

describe(LayoutStrip, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <LayoutStrip
        catalog={CATALOG}
        className="layout-strip"
        value={{ display: [], layout: "table" }}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("layout-strip").className).toBe("layout-strip");
  });
});
