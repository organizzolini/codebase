import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../testing/event-filters";
import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.constants";

import { useFiltering } from "./use-filtering";

import type { QueryParameters } from "../../use-query-parameters.types";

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
  afterEach(() => {
    delete SEARCH.filter;
    navigate.mockClear();
  });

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

  it("opens on the filter the link holds", () => {
    const filter = filterGroup("and", fieldRule("hour", "between", [22, 23]));

    SEARCH.filter = filter;

    const { result } = renderHook(() => useFiltering());

    expect(result.current.query).toStrictEqual(filter);
  });

  it("opens on the filter of the default view when the link names none", () => {
    const { result } = renderHook(() => useFiltering(EMPTY_EVENT_FILTER, []));

    expect(result.current.query).toStrictEqual(EMPTY_EVENT_FILTER);
  });

  it("writes a view picked to the link at once", () => {
    const filter = filterGroup("and", fieldRule("hour", "between", [22, 23]));
    const { result } = renderHook(() => useFiltering());

    act(() => {
      result.current.handleTreeViewSelect(filter);
    });

    expect(result.current.query).toStrictEqual(filter);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("writes an edit to the link only when the compiled query changes", () => {
    const filter = filterGroup("and", fieldRule("hour", "between", [22, 23]));
    const { result } = renderHook(() => useFiltering());

    act(() => {
      result.current.handleQueryChange(EMPTY_EVENT_FILTER);
    });

    expect(navigate).not.toHaveBeenCalled();

    act(() => {
      result.current.handleQueryChange(filter);
    });

    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("opens on the default view's filter", () => {
    const filter = filterGroup("and", fieldRule("hour", "between", [22, 23]));
    const { result } = renderHook(() =>
      useFiltering(EMPTY_EVENT_FILTER, [
        {
          description: "The events most worth a look.",
          filter,
          id: DEFAULT_VIEW_ID,
          name: "Highlights",
        },
      ]),
    );

    expect(result.current.query).toBe(filter);
  });
});
