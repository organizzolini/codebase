import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useHeadingPaging } from "./use-heading-paging";

import type { QueryNavigationOptions } from "../../../query-bar/query-bar.types";
import type { QueryState } from "../../components/query-language/query-language.types";
import type { UseHeadingPagingResult } from "./use-heading-paging.types";

const VALUE: QueryState = { display: [], layout: "grid" };

/** The hook over one heading, and what its changes call. */
function renderHeadingPaging(defaultPageSize = 50): {
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  onResize: (pathKey: string) => void;
  paging: UseHeadingPagingResult;
} {
  const onChange =
    vi.fn<(next: QueryState, options?: QueryNavigationOptions) => void>();
  const onResize = vi.fn<(pathKey: string) => void>();
  const { result } = renderHook(() =>
    useHeadingPaging({
      defaultPageSize,
      drawn: new Map(),
      onChange,
      onResize,
      path: ["color/red"],
      value: VALUE,
    }),
  );

  return { onChange, onResize, paging: result.current };
}

describe(useHeadingPaging, () => {
  it("returns its result", () => {
    expect(Object.keys(renderHeadingPaging().paging)).toStrictEqual([
      "paginate",
    ]);
  });

  it("turns the heading's page, keeping the reader where they are", () => {
    const { onChange, onResize, paging } = renderHeadingPaging();

    paging.paginate({ page: 2, size: 50 });

    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      { ...VALUE, open: { "color/red": 2 } },
      { resetScroll: false },
    );
    expect(onResize).not.toHaveBeenCalled();
  });

  it("tells of a heading whose size changes, to keep it in view", () => {
    const { onChange, onResize, paging } = renderHeadingPaging();

    paging.paginate({ page: 1, size: 25 });

    expect(onResize).toHaveBeenCalledExactlyOnceWith("color/red");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      { ...VALUE, pagination: { page: 1, size: 25 } },
      { resetScroll: false },
    );
  });

  it("takes the default size for the query's when it names none", () => {
    const { onChange, onResize, paging } = renderHeadingPaging(10);

    paging.paginate({ page: 2, size: 10 });

    expect(onResize).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      { ...VALUE, open: { "color/red": 2 } },
      { resetScroll: false },
    );
  });
});
