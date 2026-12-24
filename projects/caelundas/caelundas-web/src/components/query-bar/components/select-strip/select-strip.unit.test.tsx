import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { SelectStrip } from "./select-strip";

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

describe(SelectStrip, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <SelectStrip
        catalog={CATALOG}
        className="select-strip"
        layout="table"
        onChange={vi.fn<() => void>()}
        value={{ display: [], layout: "table" }}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("select-strip").className).toBe("select-strip");
  });
});
