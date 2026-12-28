import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQuerySlices } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices";

import { useHeadingEntries } from "./use-heading-entries";

const { toHeadingEntries: toHeadingEntriesWith } = renderHook(() =>
  useHeadingEntries(),
).result.current;
const { withOpen } = renderHook(() => useQuerySlices()).result.current;

const toHeadingEntries = (
  headings: Parameters<typeof toHeadingEntriesWith>[0],
  level: Parameters<typeof toHeadingEntriesWith>[1],
): ReturnType<typeof toHeadingEntriesWith> =>
  toHeadingEntriesWith(headings, level, withOpen);

describe("toHeadingEntries", () => {
  const heading = {
    count: 1,
    filter: "shape/round",
    metrics: [],
    name: "round",
  };
  const value = {
    display: [],
    layout: "list",
    open: { "color/blue": 1, "color/blue>shape/round": 2 },
  };

  it("names each heading's path, and whether it is open", () => {
    const [entry] = toHeadingEntries([heading], {
      onChange: vi.fn<() => void>(),
      path: ["color/blue"],
      value,
    });

    expect(entry).toMatchObject({
      isOpen: true,
      path: ["color/blue", "shape/round"],
    });
  });

  it("closes a heading without adding to history or scrolling", () => {
    const onChange = vi.fn<() => void>();
    const [entry] = toHeadingEntries([heading], {
      onChange,
      path: ["color/blue"],
      value,
    });

    entry?.onOpenChange(false);

    expect(onChange).toHaveBeenCalledWith(
      { display: [], layout: "list", open: { "color/blue": 1 } },
      { replace: true, resetScroll: false },
    );
  });

  it("holds nothing before a level is read", () => {
    expect(
      toHeadingEntries(undefined, {
        onChange: vi.fn<() => void>(),
        path: [],
        value,
      }),
    ).toStrictEqual([]);
  });
});
