import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSorting } from "./use-sorting";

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
  sort: [{ direction: "desc", key: "start" }],
}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(useSorting, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => useSorting());

    result.current.handleSortChange([
      { sortDirection: "ASC", sortKey: "NAME" },
    ]);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.replace).toBe(false);
    expect(options?.search({ page: 3 })).toStrictEqual({
      page: undefined,
      sort: [{ direction: "asc", key: "name" }],
    });
    expect(result.current.sort).toStrictEqual([
      { sortDirection: "DESC", sortKey: "START" },
    ]);
  });

  it("drops an empty list, the default standing for none, and starts over at the first page", () => {
    const { result } = renderHook(() => useSorting());

    result.current.handleSortChange([]);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.search({ page: 3 })).toStrictEqual({
      page: undefined,
      sort: undefined,
    });

    result.current.handleSortChange(undefined);

    expect(navigate.mock.lastCall?.[0].search({ page: 3 })).toStrictEqual({
      page: undefined,
      sort: undefined,
    });
  });
});
