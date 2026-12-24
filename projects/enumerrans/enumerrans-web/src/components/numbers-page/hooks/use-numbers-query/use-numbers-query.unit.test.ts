import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";
import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { useNumbersQuery } from "./use-numbers-query";

import type { QueryState } from "@codebase/presentation";

const VALUE: QueryState = { display: [], layout: "table" };

describe(useNumbersQuery, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () => useNumbersQuery(CATALOG, VALUE, vi.fn<() => void>()),
      { wrapper: RouterWrapper },
    );

    expect(result.current).toStrictEqual({
      collapseAll: result.current.collapseAll,
      columns: {
        fields: ["divisor-count", "divisor-sum", "aliquot-sum"],
        tags: [],
      },
      depth: 0,
      expandAll: result.current.expandAll,
      handleChange: result.current.handleChange,
      headers: result.current.headers,
      notice: undefined,
      onTotal: result.current.onTotal,
      results: result.current.results,
      shown: {
        ...VALUE,
        selecting: {
          attributes: ["divisor-count", "divisor-sum", "aliquot-sum"],
        },
        sorting: undefined,
      },
      total: undefined,
      unknownError: undefined,
    });
  });

  it("leaves the defaults out of a change", () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const { result } = renderHook(
      () => useNumbersQuery(CATALOG, VALUE, onChange),
      { wrapper: RouterWrapper },
    );

    act(() => {
      result.current.handleChange({ ...result.current.shown, layout: "list" });
    });

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      layout: "list",
    });
  });
});
