import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { useFiltering } from "./use-filtering";

import type { QueryParameters } from "../../use-query-params.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);
const SEARCH: QueryParameters = vi.hoisted(() => ({}));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select(SEARCH)) as never,
}));

describe(useFiltering, () => {
  it("reads its link keys and writes its changes", () => {
    const { result } = renderHook(() => useFiltering());

    result.current.handleFilterChange(EMPTY_EVENT_FILTER);

    const [options] = navigate.mock.lastCall ?? [];

    expect(options?.replace).toBe(true);
    expect(options?.search({ page: 2 })).toStrictEqual({
      filter: EMPTY_EVENT_FILTER,
      page: undefined,
    });
    expect(result.current.filter).toBeUndefined();
  });
});
