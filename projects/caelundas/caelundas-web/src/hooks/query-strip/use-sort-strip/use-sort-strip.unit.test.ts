import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../testing/render-with-search";

import { useSortStrip } from "./use-sort-strip";

import type { StripFold } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";

describe(useSortStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useSortStrip({ layout: "timeline" }), {
      wrapper,
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: [expect.objectContaining({ label: "Tag order" })],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({ verb: "Sort" }),
      names: ["Tag order"],
      title: "Sort",
    });
  });

  it("lists a facet for each sort the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      sort: [
        { direction: "desc", key: "count" },
        { direction: "asc", key: "name" },
      ],
    });
    const { result } = renderHook(() => useSortStrip({ layout: "timeline" }), {
      wrapper,
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.names).toStrictEqual(["Count", "Name"]);
    expect(result.current.facets.map((facet) => facet.direction)).toStrictEqual(
      ["DESC", "ASC"],
    );
  });

  it("holds the measurable keys beneath Metrics, beside the Tag order", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useSortStrip({ layout: "timeline" }), {
      wrapper,
    });

    await act(async () => {
      await Promise.resolve();
    });

    const { items } = result.current.menu;

    expect(items.map((item) => item.label)).toStrictEqual([
      "Tag order",
      "Metrics",
    ]);
    expect(items[1]?.children?.map((item) => item.label)).toStrictEqual([
      "Name",
      "Count",
      "Duration",
      "Start",
      "End",
    ]);
  });

  it("hands the strip's fold to each facet's ellipsis", async () => {
    const fold: StripFold = {
      isFolded: false,
      onFold: vi.fn<() => void>(),
      onUnfold: vi.fn<() => void>(),
    };
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useSortStrip({ fold, layout: "timeline" }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });
    result.current.facets[0]?.ellipsis?.onFold?.();

    expect(fold.onFold).toHaveBeenCalledTimes(1);
  });
});
