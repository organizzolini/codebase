import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupedEmptiness } from "./use-grouped-emptiness";

import type { PageData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { EmptinessContext } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";

const SETTLE: EmptinessContext = {
  dataset: null,
  filtered: false,
  visible: {
    end: new Date("2026-04-01T00:00:00.000Z"),
    start: new Date("2026-03-01T00:00:00.000Z"),
  },
};
const NONE: PageData = { count: 1, limit: 100, page: 1, total: 0 };
const SOME: PageData = { count: 1, limit: 100, page: 1, total: 3 };

describe(useGroupedEmptiness, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupedEmptiness(SETTLE, false));

    expect(result.current).toStrictEqual({
      emptiness: null,
      onTopPageChange: expect.any(Function),
      topPage: null,
    });
  });

  it("keeps its handler across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useGroupedEmptiness(SETTLE, false),
    );
    const { onTopPageChange } = result.current;

    rerender();

    expect(result.current.onTopPageChange).toBe(onTopPageChange);
  });

  it("names the empty days once the top level holds no group, and nothing while it holds some", async () => {
    const { result } = renderHook(() => useGroupedEmptiness(SETTLE, false));

    expect(result.current.emptiness).toBeNull();

    act(() => {
      result.current.onTopPageChange(NONE);
    });

    await waitFor(() => {
      expect(result.current.emptiness).toStrictEqual({ kind: "database" });
    });

    act(() => {
      result.current.onTopPageChange(SOME);
    });

    expect(result.current.emptiness).toBeNull();
    expect(result.current.topPage).toBe(SOME);
  });

  it("keeps the last page but names no empty days from a total read for an earlier load", async () => {
    const { rerender, result } = renderHook(
      ({ settle }) => useGroupedEmptiness(settle, false),
      { initialProps: { settle: SETTLE } },
    );

    act(() => {
      result.current.onTopPageChange(NONE);
    });

    await waitFor(() => {
      expect(result.current.emptiness).not.toBeNull();
    });

    rerender({ settle: { ...SETTLE } });

    expect(result.current.topPage).toBe(NONE);
    expect(result.current.emptiness).toBeNull();

    act(() => {
      result.current.onTopPageChange(NONE);
    });

    await waitFor(() => {
      expect(result.current.emptiness).not.toBeNull();
    });
  });

  it("names the empty days from a page read before the load it answers lands", async () => {
    const { rerender, result } = renderHook(
      ({ isReloading, settle }) => useGroupedEmptiness(settle, isReloading),
      { initialProps: { isReloading: true, settle: SETTLE } },
    );

    act(() => {
      result.current.onTopPageChange(NONE);
    });

    expect(result.current.emptiness).toBeNull();

    rerender({ isReloading: false, settle: { ...SETTLE } });

    await waitFor(() => {
      expect(result.current.emptiness).toStrictEqual({ kind: "database" });
    });
  });

  it("says nothing for a layout that lists no groups", () => {
    const { result } = renderHook(() => useGroupedEmptiness(null, false));

    act(() => {
      result.current.onTopPageChange(NONE);
    });

    expect(result.current.emptiness).toBeNull();
  });
});
