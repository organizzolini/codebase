import { renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { enumeruntApi } from "../../../../../testing/api/enumerunt-api";
import { serveGraphqlApi } from "../../../../../testing/api/graphql-api";
import { LevelDocument } from "../../../../graphql/generated/operations";

import { useGroupFilters } from "./use-group-filters";

import type { QueryCatalog } from "@codebase/presentation";

const CATALOG: QueryCatalog = {
  displays: [],
  fields: [],
  groups: [{ name: "Parity", slug: "parity" }],
  layouts: [],
  tags: [],
  views: [],
};

describe(useGroupFilters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupFilters(CATALOG));

    expect(result.current).toStrictEqual({
      catalog: CATALOG,
      loadFilters: result.current.loadFilters,
    });
  });

  it("fills a group with the headings of its level", async () => {
    serveGraphqlApi(
      enumeruntApi.query(LevelDocument, () =>
        HttpResponse.json({
          data: {
            level: {
              headings: [
                {
                  count: 5,
                  filter: "parity/even",
                  metrics: [],
                  name: "Even",
                  note: null,
                },
              ],
              pageInfo: { page: 1, size: 100, total: 1 },
            },
          },
        }),
      ),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    expect(result.current.catalog.groups[0]?.filters).toBeUndefined();
    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(result.current.catalog.groups[0]?.filters).toStrictEqual([
        { name: "Even", note: undefined, slug: "even" },
      ]);
    });
  });

  it("leaves a group whose read fails with no filters to offer", async () => {
    serveGraphqlApi(
      enumeruntApi.query(LevelDocument, () =>
        HttpResponse.json({ errors: [{ message: "Down." }] }),
      ),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(result.current.catalog.groups[0]?.filters).toStrictEqual([]);
    });
  });
});
