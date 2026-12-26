import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../../testing/meanderaw-attributes";
import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { useMeandersQuery } from "./use-meanders-query";

import type { QueryState } from "@codebase/presentation";

const VALUE: QueryState = { display: [], layout: "list" };

const ROWS = { field: "rows", operator: "IS", values: ["4"] } as const;

const TWO_COLUMNS = {
  field: "columns",
  operator: "IS",
  values: ["2"],
} as const;

/** The hook over one link, and the changes it hands on. */
function renderQuery(value: QueryState): {
  onChange: ReturnType<typeof vi.fn<(next: QueryState) => void>>;
  result: { current: ReturnType<typeof useMeandersQuery> };
} {
  const onChange = vi.fn<(next: QueryState) => void>();
  const { result } = renderHook(
    () => useMeandersQuery(CATALOG, value, onChange),
    { wrapper: RouterWrapper },
  );

  return { onChange, result };
}

describe(useMeandersQuery, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () => useMeandersQuery(CATALOG, VALUE, () => {}),
      { wrapper: RouterWrapper },
    );
    expect(result.current).toStrictEqual({
      ...result.current,
      depth: 1,
      shown: {
        display: [],
        filtering: { rules: [ROWS] },
        grouping: CATALOG.defaults.grouping,
        layout: "list",
        selecting: CATALOG.defaults.selecting,
        sorting: CATALOG.defaults.sorting,
      },
    });
    expect(result.current.headers.map(({ name }) => name)).toStrictEqual([
      "Code",
      "Drawing",
      "Rows",
      "Columns",
      "Pattern",
    ]);
  });

  it("offers a view per pattern, keeping the reader's other filters", () => {
    const { result } = renderQuery({
      ...VALUE,
      filtering: { rules: [ROWS, TWO_COLUMNS] },
    });

    expect(result.current.catalog.views.map(({ name }) => name)).toStrictEqual([
      "Arcade",
      "Comb",
    ]);
    expect(
      result.current.catalog.views[0]?.query?.filtering?.rules,
    ).toStrictEqual([
      ROWS,
      TWO_COLUMNS,
      { field: "pattern", operator: "IS", values: ["arcade"] },
    ]);
  });

  it("takes the filter of a link that names only a view", () => {
    const { result } = renderQuery({ ...VALUE, viewing: { view: "comb" } });

    expect(result.current.shown.filtering?.rules).toStrictEqual([
      ROWS,
      { field: "pattern", operator: "IS", values: ["comb"] },
    ]);
  });

  it("leaves the defaults out of a change", () => {
    const { onChange, result } = renderQuery(VALUE);

    act(() => {
      result.current.handleChange({ ...result.current.shown, layout: "table" });
    });

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      filtering: { rules: [ROWS] },
      layout: "table",
    });
  });

  it("keeps the last grouping level removed", () => {
    const { onChange, result } = renderQuery(VALUE);
    const { grouping: _grouping, ...ungrouped } = result.current.shown;

    act(() => {
      result.current.handleChange(ungrouped);
    });

    expect(onChange.mock.lastCall?.[0]?.grouping).toStrictEqual({
      levels: [],
    });
  });

  it("keeps a grouping the reader chose", () => {
    const { onChange, result } = renderQuery(VALUE);

    act(() => {
      result.current.handleChange({
        ...result.current.shown,
        grouping: { levels: ["columns"] },
      });
    });

    expect(onChange.mock.lastCall?.[0]?.grouping).toStrictEqual({
      levels: ["columns"],
    });
  });

  it("nests by nothing where the grouping is lists, not levels", () => {
    const { result } = renderQuery({
      ...VALUE,
      grouping: { lists: [["pattern"]] },
    });

    expect(result.current.depth).toBe(0);
  });

  it("nests a root by every attribute the API expands it to", () => {
    // Unseen, under Pieces, is held by no meander and still a level.
    const { result } = renderQuery({
      ...VALUE,
      grouping: { levels: ["pieces", "size"] },
    });

    expect(result.current.depth).toBe(3);
  });

  it("offers no view where the page groups by nothing", () => {
    const catalog = {
      ...CATALOG,
      defaults: { ...CATALOG.defaults, grouping: { levels: [] } },
    };
    const { result } = renderHook(
      () => useMeandersQuery(catalog, VALUE, () => {}),
      { wrapper: RouterWrapper },
    );

    expect(result.current.catalog.views).toStrictEqual([]);
  });
});
