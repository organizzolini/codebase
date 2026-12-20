import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { useViewQuery } from "./use-view-query";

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

  it("reads the filter, group and sort the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:type" }],
      sort: [{ direction: "asc", key: "name" }],
    });
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:type" }],
      sort: [{ direction: "asc", key: "name" }],
    });
  });
});
