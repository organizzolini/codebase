import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useCalendarCatalog } from "./use-calendar-catalog";

describe(useCalendarCatalog, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useCalendarCatalog({ facets: [], layout: "timeline" }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      catalog: expect.objectContaining({
        defaultSort: { field: "group", order: "ASCENDING" },
      }),
      filterCatalog: expect.objectContaining({ attributes: expect.anything() }),
    });
  });
});
