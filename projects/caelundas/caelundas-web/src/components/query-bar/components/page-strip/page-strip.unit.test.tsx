import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { PageStrip } from "./page-strip";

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

describe(PageStrip, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <PageStrip
        catalog={CATALOG}
        className="page-strip"
        page={{ count: 2, page: 1, size: 100, total: 150 }}
        query={{
          onPageChange: vi.fn<() => void>(),
          pagination: { page: 1, size: 100 },
          value: { display: [], layout: "table" },
        }}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("page-strip").className).toBe("page-strip");
  });
});
