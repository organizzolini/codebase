import { act, renderHook, type RenderHookResult } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useOpenPaths } from "./use-open-paths";

import type { QueryNavigationOptions } from "../../../query-bar/query-bar.types";
import type { QueryState } from "../../components/query-language/query-language.types";
import type { UseOpenPathsResult } from "./use-open-paths.types";

/** A query with no room for another heading. */
const FULL: QueryState = {
  display: [],
  layout: "grid",
  open: { [`shape/${"x".repeat(5960)}`]: 1 },
};

/** A query with room for one more of the two headings. */
const NEAR_BUDGET: QueryState = {
  display: [],
  layout: "grid",
  open: { [`shape/${"x".repeat(5920)}`]: 1 },
};

const DRAWN = new Map([["", ["color/red", "color/blue"]]]);

/** The length of `open` as the link writes it. */
function encodedLength(open: QueryState["open"]): number {
  return new URLSearchParams({ open: JSON.stringify(open) }).toString().length;
}

/** The hook over a query it keeps, and what its changes call. */
function renderOpenPaths(
  initial: QueryState,
  drawn: Map<string, readonly string[]> = DRAWN,
): {
  last: () => QueryState;
  view: RenderHookResult<UseOpenPathsResult, { value: QueryState }>;
} {
  const onChange =
    vi.fn<(next: QueryState, options?: QueryNavigationOptions) => void>();
  const view = renderHook(
    ({ value }) => useOpenPaths({ drawn, onChange, value }),
    { initialProps: { value: initial } },
  );
  const last = (): QueryState => onChange.mock.lastCall?.[0] ?? initial;

  return { last, view };
}

describe(useOpenPaths, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useOpenPaths({
        drawn: DRAWN,
        onChange: vi.fn<(next: QueryState) => void>(),
        value: FULL,
      }),
    );

    expect(Object.keys(result.current)).toStrictEqual([
      "changeQuery",
      "collapseAll",
      "expandAll",
      "notice",
    ]);
    expect(result.current.notice).toBeUndefined();
  });

  it("opens headings in drawn order up to the budget, saying how many", () => {
    const { last, view } = renderOpenPaths(NEAR_BUDGET);

    act(() => {
      view.result.current.expandAll(0);
    });
    view.rerender({ value: last() });

    expect(last().open).toHaveProperty(["color/red"]);
    expect(last().open).not.toHaveProperty(["color/blue"]);
    expect(encodedLength(last().open)).toBeLessThanOrEqual(6000);
    expect(view.result.current.notice?.text).toBe(
      "Opened 1 of 2 headings. Close some to open more.",
    );
  });

  it("refuses one heading past the budget aloud", () => {
    const { last, view } = renderOpenPaths(FULL);

    act(() => {
      view.result.current.changeQuery({
        ...FULL,
        open: { ...FULL.open, "color/red": 1 },
      });
    });
    view.rerender({ value: last() });

    expect(last().open).toStrictEqual(FULL.open);
    expect(view.result.current.notice?.text).toBe(
      "Too many headings are open. Close some to open more.",
    );

    act(() => {
      view.result.current.collapseAll(0);
    });
    view.rerender({ value: last() });

    expect(last()).not.toHaveProperty("open");
    expect(view.result.current.notice).toBeUndefined();
  });

  it("says nothing while everything fits", () => {
    const { last, view } = renderOpenPaths({ display: [], layout: "grid" });

    act(() => {
      view.result.current.expandAll(0);
    });
    view.rerender({ value: last() });

    expect(Object.keys(last().open ?? {})).toStrictEqual(DRAWN.get(""));
    expect(view.result.current.notice).toBeUndefined();
  });

  it("opens a facet's headings in the order they are drawn", () => {
    const { last, view } = renderOpenPaths(
      { display: [], layout: "grid" },
      new Map([
        ["", ["a/1", "a/2"]],
        ["a/1", ["a/1>b/1"]],
        ["a/2", ["a/2>b/1"]],
      ]),
    );

    act(() => {
      view.result.current.expandAll(1);
    });

    expect(Object.keys(last().open ?? {})).toStrictEqual([
      "a/1>b/1",
      "a/2>b/1",
    ]);
  });

  it("changes the open headings in place, and passes a caller's options on", () => {
    const onChange =
      vi.fn<(next: QueryState, options?: QueryNavigationOptions) => void>();
    const { result } = renderHook(() =>
      useOpenPaths({
        drawn: DRAWN,
        onChange,
        value: { display: [], layout: "grid" },
      }),
    );

    act(() => {
      result.current.expandAll(0);
      result.current.collapseAll(0);
      result.current.changeQuery(FULL, { resetScroll: true });
    });

    expect(onChange.mock.calls.map(([, options]) => options)).toStrictEqual([
      { replace: true, resetScroll: false },
      { replace: true, resetScroll: false },
      { resetScroll: true },
    ]);
  });

  it("tells each refusal apart, though its words repeat", () => {
    const { view } = renderOpenPaths(FULL);
    const next = { ...FULL, open: { ...FULL.open, "color/red": 1 } };

    act(() => {
      view.result.current.changeQuery(next);
    });
    const first = view.result.current.notice;
    act(() => {
      view.result.current.changeQuery(next);
    });

    expect(view.result.current.notice?.text).toBe(first?.text);
    expect(view.result.current.notice?.key).not.toBe(first?.key);
  });

  it("forgets a refusal once the open headings change", () => {
    const { view } = renderOpenPaths(FULL);

    act(() => {
      view.result.current.changeQuery({
        ...FULL,
        open: { ...FULL.open, "color/red": 1 },
      });
    });
    view.rerender({ value: { ...FULL, open: {} } });
    view.rerender({ value: FULL });

    expect(view.result.current.notice).toBeUndefined();
  });
});
