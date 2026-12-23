import { renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import { serveGraphqlApi } from "../../../../../testing/api/graphql-api";
import { LevelDocument } from "../../../../graphql/generated/operations";

import { useGroupFilters } from "./use-group-filters";

import type { LevelQuery } from "../../../../graphql/generated/operations";
import type { QueryCatalog } from "@codebase/presentation";

const CATALOG: QueryCatalog = {
  attributes: [
    { discrete: {}, name: "Parity", slug: "parity", strips: ["group"] },
  ],
  displays: [],
  layouts: [],
  views: [],
};

/** A level answer holding headings named by their filter references. */
function levelOf(
  filters: readonly string[],
  total: number,
  page = 1,
): LevelQuery["level"] {
  return {
    headings: filters.map((filter) => ({
      count: 1,
      filter,
      metrics: [],
      name: filter.slice(filter.indexOf("/") + 1),
      note: null,
    })),
    pageInfo: { page, size: 100, total },
  };
}

describe(useGroupFilters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupFilters(CATALOG));

    expect(result.current).toStrictEqual({
      catalog: CATALOG,
      failures: {},
      loadFilters: result.current.loadFilters,
    });
  });

  it("fills a group with the headings of its level", async () => {
    serveGraphqlApi(
      enumerransApi.query(LevelDocument, () =>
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

    expect(
      result.current.catalog.attributes[0]?.discrete?.options,
    ).toBeUndefined();
    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toStrictEqual([{ name: "Even", note: undefined, slug: "even" }]);
    });
  });

  it("keeps the failure of a group's read, and offers it no filters", async () => {
    serveGraphqlApi(
      enumerransApi.query(LevelDocument, () =>
        HttpResponse.json({ errors: [{ message: "Down." }] }),
      ),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(result.current.failures["parity"]?.message).toBe("Down.");
    });
    expect(
      result.current.catalog.attributes[0]?.discrete?.options,
    ).toBeUndefined();
  });

  it("asks again for a group whose read failed, and clears the failure", async () => {
    let isDown = true;

    serveGraphqlApi(
      enumerransApi.query(LevelDocument, () =>
        isDown
          ? HttpResponse.json({ errors: [{ message: "Down." }] })
          : HttpResponse.json({ data: { level: levelOf(["parity/odd"], 1) } }),
      ),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    result.current.loadFilters("parity");
    await waitFor(() => {
      expect(result.current.failures["parity"]).toBeDefined();
    });

    isDown = false;
    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toStrictEqual([{ name: "odd", note: undefined, slug: "odd" }]);
    });
    expect(result.current.failures).toStrictEqual({});
  });

  it("reads every page of a group's headings", async () => {
    const pages = [
      Array.from({ length: 100 }, (_, index) => `parity/a${index}`),
      ["parity/b0", "parity/b1"],
    ];

    serveGraphqlApi(
      enumerransApi.query(LevelDocument, ({ variables }) => {
        const page = variables.query.pagination.page;

        return HttpResponse.json({
          data: { level: levelOf(pages[page - 1] ?? [], 102, page) },
        });
      }),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toHaveLength(102);
    });
  });

  it("fails a group whose headings name another group", async () => {
    serveGraphqlApi(
      enumerransApi.query(LevelDocument, () =>
        HttpResponse.json({ data: { level: levelOf(["size/large"], 1) } }),
      ),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    result.current.loadFilters("parity");

    await waitFor(() => {
      expect(result.current.failures["parity"]?.message).toBe(
        "The filter size/large is not one of parity.",
      );
    });
  });

  it("reads a group once, however often it is asked for", async () => {
    let reads = 0;

    serveGraphqlApi(
      enumerransApi.query(LevelDocument, () => {
        reads += 1;

        return HttpResponse.json({
          data: { level: levelOf(["parity/odd"], 1) },
        });
      }),
    );

    const { result } = renderHook(() => useGroupFilters(CATALOG));

    result.current.loadFilters("parity");
    result.current.loadFilters("parity");
    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toHaveLength(1);
    });
    result.current.loadFilters("parity");
    await settleGraphqlMockServer();

    expect(reads).toBe(1);
  });
});
