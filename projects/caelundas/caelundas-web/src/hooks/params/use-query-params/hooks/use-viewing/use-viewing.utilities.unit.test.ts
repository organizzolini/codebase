import { describe, expect, it } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { toViewChange } from "./use-viewing.utilities";

describe(toViewChange, () => {
  it("sets the filter, group and sort and starts over at the first page", () => {
    expect(
      toViewChange({
        filter: EMPTY_EVENT_FILTER,
        group: [{ field: "tag:type" }],
        sort: undefined,
      }),
    ).toStrictEqual({
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:type" }],
      page: undefined,
      sort: undefined,
    });
  });
});
