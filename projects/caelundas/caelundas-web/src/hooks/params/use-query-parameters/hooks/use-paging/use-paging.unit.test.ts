import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePaging } from "./use-paging";

import type { QueryParameters } from "../../use-query-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);
const SEARCH: QueryParameters = vi.hoisted(() => ({
  page: 2,
  "page.size": 50,
}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(usePaging, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => usePaging());

    result.current.handlePageChange(3);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.search({ fold: "group" })).toStrictEqual({
      fold: "group",
      page: 3,
    });
    expect(result.current).toMatchObject({ page: 2, size: 50 });
  });

  it("leaves the first page to the default", () => {
    const { result } = renderHook(() => usePaging());

    result.current.handlePageChange(1);

    expect(navigate.mock.lastCall?.[0].search({})).toStrictEqual({
      page: undefined,
    });
  });

  it("starts over at the first page on a new size", () => {
    const { result } = renderHook(() => usePaging());

    result.current.handlePageSizeChange(500);

    expect(navigate.mock.lastCall?.[0].search({ page: 4 })).toStrictEqual({
      page: undefined,
      "page.size": 500,
    });
  });
});
