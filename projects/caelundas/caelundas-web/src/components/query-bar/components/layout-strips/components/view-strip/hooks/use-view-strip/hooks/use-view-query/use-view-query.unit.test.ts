import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../../../testing/render-with-search";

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
      filter: [],
      group: [["type"]],
      sort: [{ field: "name", order: "ASCENDING" }],
    });
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({
      filter: [],
      group: [["type"]],
      sort: [{ field: "name", order: "ASCENDING" }],
    });
  });
});
