import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../../../testing/render-with-search";

import { useDisplayQuery } from "./use-display-query";

import type { SearchWrapper } from "../../../../../../../../../../../testing/render-with-search";
import type { UseDisplayQueryResult } from "./use-display-query.types";

/**
 * Renders the hook on a link, once the router has settled.
 */
async function setup(
  search: Parameters<typeof createSearchWrapper>[0] = {},
): Promise<SearchWrapper & { result: { current: UseDisplayQueryResult } }> {
  const harness = await createSearchWrapper(search);
  const hook = renderHook(() => useDisplayQuery(), {
    wrapper: harness.wrapper,
  });

  await act(async () => {
    await Promise.resolve();
  });

  return { ...harness, result: hook.result };
}

describe(useDisplayQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useDisplayQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: {},
    });
  });

  it("reads the display keys, leaving the layout's out", async () => {
    const { result } = await setup({
      layout: "calendar-week",
      "layout.ad": "c",
      "layout.colors": false,
      "layout.symbols": "emojis",
    });

    expect(result.current.value).toStrictEqual({
      "layout.ad": "c",
      "layout.colors": false,
      "layout.symbols": "emojis",
    });
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a change in place, the rest of the link staying", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      layout: "calendar-week",
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({ "layout.colors": false });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      layout: "calendar-week",
      "layout.colors": false,
    });
    expect(getHistoryLength()).toBe(before);
  });

  it("clears every display key in place on reset", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      layout: "calendar-week",
      "layout.ad": "e",
      "layout.symbols": "emojis",
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ layout: "calendar-week" });
    expect(getSearch()).not.toHaveProperty("layout.ad");
    expect(getSearch()).not.toHaveProperty("layout.symbols");
    expect(getHistoryLength()).toBe(before);
  });
});
