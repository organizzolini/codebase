import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { useSelectQuery } from "../../../../../../../../hooks/use-select-query/use-select-query";

import { useSelectColumns } from "./use-select-columns";

import type { RenderedSearch } from "../../../../../../../../../testing/render-with-search";
import type { UseSelectColumnsResult } from "./use-select-columns.types";

async function renderColumns(columns?: readonly string[]): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseSelectColumnsResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    "select.columns": columns,
  });
  const { result } = renderHook(
    () => {
      const { onChange, value } = useSelectQuery("table");

      return useSelectColumns({ fields: [], onChange, tags: [], value });
    },
    { wrapper },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return { getSearch, result };
}

describe(useSelectColumns, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({
      "select.columns": undefined,
    });
    const { result } = renderHook(
      () =>
        useSelectColumns({
          fields: [],
          onChange: vi.fn<() => void>(),
          tags: [],
          value: [],
        }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: expect.any(Array),
      menu: expect.objectContaining({ verb: "Select" }),
      names: ["Name", "Start", "End"],
    });
  });

  it("drops the column of a facet, none left meaning the defaults", async () => {
    const { getSearch, result } = await renderColumns(["name"]);

    act(() => {
      result.current.facets[0]?.ellipsis?.onRemove?.();
    });

    expect(getSearch()["select.columns"]).toBeUndefined();
  });
});
