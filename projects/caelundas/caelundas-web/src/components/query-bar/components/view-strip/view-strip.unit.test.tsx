import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { ViewStrip } from "./view-strip";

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

describe(ViewStrip, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <ViewStrip
        catalog={CATALOG}
        className="view-strip"
        query={{
          onChange: vi.fn<() => void>(),
          toSearch: () => ({}),
          value: { display: [], layout: "table" },
        }}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("view-strip").className).toBe("view-strip");
  });
});
