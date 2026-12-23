import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSelectQuery } from "./use-select-query";

import type { SearchWrapper } from "../../../../../../../testing/render-with-search";
import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseSelectQueryResult } from "./use-select-query.types";

/**
 * Renders the hook on a link, once the router has settled.
 */
async function setup(
  layout: LayoutName,
  search: Parameters<typeof createSearchWrapper>[0] = {},
): Promise<SearchWrapper & { result: { current: UseSelectQueryResult } }> {
  const harness = await createSearchWrapper(search);
  const hook = renderHook(() => useSelectQuery(layout), {
    wrapper: harness.wrapper,
  });

  await act(async () => {
    await Promise.resolve();
  });

  return { ...harness, result: hook.result };
}

describe(useSelectQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useSelectQuery("table"), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: [],
    });
  });

  it("reads the columns on the table and the metrics on the charts", async () => {
    const link = {
      "select.columns": ["name", "start"],
      "select.metrics": ["events"],
    };
    const table = await setup("table", link);
    const charts = await setup("charts", link);

    expect(table.result.current.value).toStrictEqual(["name", "start"]);
    expect(table.result.current.isDefault).toBe(false);
    expect(charts.result.current.value).toStrictEqual(["events"]);
  });

  it("writes the columns, drops the sorts of a hidden one, and returns to the first page as a new history entry", async () => {
    const { getHistoryLength, getSearch, result } = await setup("table", {
      page: 3,
      sort: [
        { field: "name", order: "ASCENDING" },
        { field: "duration", order: "DESCENDING" },
      ],
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange(["name", "start"]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      "select.columns": ["name", "start"],
      sort: [{ field: "name", order: "ASCENDING" }],
    });
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("leaves no empty sort in the link when the last sort's column is deselected", async () => {
    const { getSearch, result } = await setup("table", {
      sort: [{ field: "duration", order: "DESCENDING" }],
    });

    await act(async () => {
      result.current.onChange(["name", "start"]);
      await Promise.resolve();
    });

    expect(getSearch().sort).toBeUndefined();
  });

  it("writes the columns of a link with no sort, and adds none", async () => {
    const { getSearch, result } = await setup("table", { page: 2 });

    await act(async () => {
      result.current.onChange(["name", "start"]);
      await Promise.resolve();
    });

    expect(getSearch()["select.columns"]).toStrictEqual(["name", "start"]);
    expect(getSearch().sort).toBeUndefined();
  });

  it("writes the metrics beside the page, and drops an empty list for the layout's defaults", async () => {
    const { getHistoryLength, getSearch, result } = await setup("charts", {
      page: 2,
      "select.metrics": ["events"],
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange(["duration"]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      page: 2,
      "select.metrics": ["duration"],
    });
    expect(getHistoryLength()).toBe(before + 1);

    await act(async () => {
      result.current.onChange([]);
      await Promise.resolve();
    });

    expect(getSearch()).not.toHaveProperty("select.metrics");
  });

  it("clears the selection to the defaults on reset", async () => {
    const { getSearch, result } = await setup("table", {
      "select.columns": ["name"],
    });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch()).not.toHaveProperty("select.columns");
  });
});
