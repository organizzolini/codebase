import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { usePageStrip } from "./use-page-strip";

import type { PageData } from "../../../../../layouts/components/calendar-loader/components/events-api/events-api.types";

const PAGE: PageData = { count: 4, number: 2, size: 25, total: 90 };

/**
 * Renders the hook for a page, on a link that names it.
 */
async function render(
  page: null | PageData,
  search: Readonly<Record<string, unknown>> = {},
): Promise<{
  getHistoryLength: () => number;
  getSearch: () => ReturnType<
    Awaited<ReturnType<typeof createSearchWrapper>>["getSearch"]
  >;
  result: { current: ReturnType<typeof usePageStrip> };
}> {
  const { getHistoryLength, getSearch, wrapper } =
    await createSearchWrapper(search);
  const { result } = renderHook(() => usePageStrip({ page }), { wrapper });

  await act(async () => {
    await Promise.resolve();
  });

  return { getHistoryLength, getSearch, result };
}

describe(usePageStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ page: 2 });
    const { result } = renderHook(() => usePageStrip({ page: PAGE }), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({
        multiple: false,
        placeholder: "Search pages...",
      }),
      onNext: expect.any(Function),
      onPrevious: expect.any(Function),
      range: "26 to 50 of 90",
      sizes: expect.objectContaining({ label: "Per page", value: "25" }),
      title: "Page",
    });
  });

  it("lists a row for each page, with the rows it covers, the shown one ticked", async () => {
    const { result } = await render(PAGE);
    const { items, value } = result.current.menu;

    expect(items.map((item) => item.label)).toStrictEqual([
      "Page 1",
      "Page 2",
      "Page 3",
      "Page 4",
    ]);
    expect(items).toMatchObject([
      { trailing: "1–25" },
      { trailing: "26–50" },
      { trailing: "51–75" },
      { trailing: "76–90" },
    ]);
    expect(value).toStrictEqual(["2"]);
  });

  it("offers the sizes, the shown one picked", async () => {
    const { result } = await render({ ...PAGE, size: 250 });

    expect(
      result.current.sizes.options.map((option) => option.value),
    ).toStrictEqual(["100", "250", "500", "1000"]);
    expect(result.current.sizes.value).toBe("250");
  });

  it("writes the page picked from the list", async () => {
    const { getSearch, result } = await render(PAGE, { page: 2 });

    act(() => {
      result.current.menu.onValueChange(["4"]);
    });

    await waitFor(() => {
      expect(getSearch().page).toBe(4);
    });
  });

  it("writes a size picked, from the first page", async () => {
    const { getSearch, result } = await render(PAGE, { page: 3 });

    act(() => {
      result.current.sizes.onValueChange("500");
    });

    await waitFor(() => {
      expect(getSearch()["page.size"]).toBe(500);
    });

    expect(getSearch().page).toBeUndefined();
  });

  it("steps to the next page and back to the first, which the link leaves out", async () => {
    const { getSearch, result } = await render(PAGE, { page: 2 });

    act(() => {
      result.current.onNext?.();
    });

    await waitFor(() => {
      expect(getSearch().page).toBe(3);
    });

    act(() => {
      result.current.onPrevious?.();
    });

    await waitFor(() => {
      expect(getSearch().page).toBeUndefined();
    });
  });

  it("has no previous step on the first page and no next on the last", async () => {
    const first = await render({ ...PAGE, number: 1 });
    const last = await render({ ...PAGE, number: 4 });

    expect(first.result.current.onPrevious).toBeUndefined();
    expect(first.result.current.onNext).toBeDefined();
    expect(last.result.current.onNext).toBeUndefined();
    expect(last.result.current.onPrevious).toBeDefined();
  });

  it("says the first row, the last and how many there are", async () => {
    const { result } = await render({ ...PAGE, number: 4 });

    expect(result.current.range).toBe("76 to 90 of 90");
  });

  it("starts at 0 for an empty list", async () => {
    const { result } = await render({
      count: 1,
      number: 1,
      size: 25,
      total: 0,
    });

    expect(result.current.range).toBe("0 to 0 of 0");
    expect(result.current.menu.items).toMatchObject([{ trailing: "1–1" }]);
  });

  it("gives an empty strip while the page is unknown", async () => {
    const { result } = await render(null);

    expect(result.current.range).toBe("0 to 0 of 0");
  });

  it("writes nothing for a pick that names no page", async () => {
    const { getHistoryLength, result } = await render(PAGE);
    const before = getHistoryLength();

    act(() => {
      result.current.menu.onValueChange([]);
      result.current.menu.onValueChange(["x"]);
    });

    expect(getHistoryLength()).toBe(before);
  });
});
