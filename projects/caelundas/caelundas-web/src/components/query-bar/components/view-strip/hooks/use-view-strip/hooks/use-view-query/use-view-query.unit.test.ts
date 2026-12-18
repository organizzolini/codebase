import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { useViewQuery } from "./use-view-query";

import type { ViewSearch } from "../../../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { ViewQuery } from "./use-view-query.types";

describe(useViewQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      value: {
        filter: undefined,
        group: undefined,
        sort: undefined,
      },
    });
  });

  it("reads the group and sort the link names without overwriting them with opening", async () => {
    const opening: ViewSearch = {
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:sign" }],
      sort: [{ direction: "asc", key: "name" }],
    };
    const { wrapper } = await createSearchWrapper({
      group: [{ field: "tag:type" }],
      sort: [{ direction: "asc", key: "name" }],
    });
    const { result } = renderHook(() => useViewQuery(opening), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toMatchObject({
      group: [{ field: "tag:type" }],
      sort: [{ direction: "asc", key: "name" }],
    });
  });

  it("returns the opening view on the first pre-effect render of a bare link, replaces in place, and does not re-apply after clearing", async () => {
    const opening: ViewSearch = {
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:sign" }],
      sort: [{ direction: "asc", key: "name" }],
    };
    const seen: ViewQuery[] = [];
    const { getHistoryLength, getSearch, setSearch, wrapper } =
      await createSearchWrapper();
    const before = getHistoryLength();
    const { result } = renderHook(
      () => {
        const query = useViewQuery(opening);

        seen.push(query.value);

        return query;
      },
      { wrapper },
    );

    expect(seen[0]).toStrictEqual(opening);

    await waitFor(() => {
      expect(getSearch()).toMatchObject(opening);
    });

    expect(getHistoryLength()).toBe(before);

    await setSearch({
      filter: undefined,
      group: undefined,
      sort: undefined,
    });

    await waitFor(() => {
      expect(result.current.value).toStrictEqual({
        filter: undefined,
        group: undefined,
        sort: undefined,
      });
    });
  });
});
