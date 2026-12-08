import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fieldRule, filterGroup } from "../../../../testing/event-filters";
import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../components/querying/query-bar/components/view-strip/components/views/views.constants";

import { useFilterDraft } from "./use-filter-draft";

import type { QueryParameters } from "../../../components/calendar/events-calendar/calendar-search.types";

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

const HOURS = filterGroup("and", fieldRule("hour", "between", [22, 23]));

describe(useFilterDraft, () => {
  afterEach(() => {
    delete SEARCH.filter;
    navigate.mockClear();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useFilterDraft());

    expect(result.current).toStrictEqual({
      onQueryChange: expect.any(Function),
      query: EMPTY_EVENT_FILTER,
    });
  });

  it("opens on the filter the link holds", () => {
    SEARCH.filter = HOURS;

    const { result } = renderHook(() => useFilterDraft());

    expect(result.current.query).toStrictEqual(HOURS);
  });

  it("opens on the default view's filter when the link names none", () => {
    const { result } = renderHook(() =>
      useFilterDraft({
        views: [
          {
            description: "The events most worth a look.",
            filter: HOURS,
            id: DEFAULT_VIEW_ID,
            name: "Highlights",
          },
        ],
      }),
    );

    expect(result.current.query).toBe(HOURS);
  });

  it("opens on no filter when the data has no default view", () => {
    const { result } = renderHook(() => useFilterDraft({ views: [] }));

    expect(result.current.query).toStrictEqual(EMPTY_EVENT_FILTER);
  });

  it("writes an edit to the link only when the compiled query changes", () => {
    const { result } = renderHook(() => useFilterDraft());

    act(() => {
      result.current.onQueryChange(EMPTY_EVENT_FILTER);
    });

    expect(navigate).not.toHaveBeenCalled();

    act(() => {
      result.current.onQueryChange(HOURS);
    });

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(result.current.query).toStrictEqual(HOURS);
  });
});
