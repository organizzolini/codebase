import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNumbersApi } from "../../../../../../../testing/api/numbers-api";

import { useHeadings } from "./use-headings";

import type { NumbersState } from "../../../../numbers-page.types";

const VALUE: NumbersState = {
  display: [],
  grouping: { levels: ["parity"] },
  layout: "table",
  open: { "parity/odd": 1 },
  selecting: { fields: ["digit-sum"], tags: [] },
};

describe(useHeadings, () => {
  it("returns its result", async () => {
    serveNumbersApi();
    const onTotal = vi.fn<(total: number) => void>();

    const { result } = renderHook(() =>
      useHeadings({
        onChange: vi.fn<() => void>(),
        onTotal,
        path: [],
        value: VALUE,
      }),
    );

    await waitFor(() => {
      expect(result.current.total).toBe(2);
    });
    expect(result.current).toStrictEqual({
      error: undefined,
      headings: expect.any(Array),
      isLoading: false,
      retry: expect.any(Function),
      total: 2,
    });
    expect(onTotal).toHaveBeenCalledWith(2);
    expect(
      result.current.headings.map(({ isOpen, path }) => [path, isOpen]),
    ).toStrictEqual([
      [["parity/even"], false],
      [["parity/odd"], true],
    ]);
  });

  it("opens a heading without adding to history or scrolling", async () => {
    serveNumbersApi();
    const onChange = vi.fn<(next: NumbersState) => void>();

    const { result } = renderHook(() =>
      useHeadings({ onChange, path: [], value: VALUE }),
    );

    await waitFor(() => {
      expect(result.current.headings).toHaveLength(2);
    });
    result.current.headings[0]?.onOpenChange(true);

    expect(onChange).toHaveBeenCalledWith(
      { ...VALUE, open: { "parity/even": 1, "parity/odd": 1 } },
      { replace: true, resetScroll: false },
    );
  });
});
