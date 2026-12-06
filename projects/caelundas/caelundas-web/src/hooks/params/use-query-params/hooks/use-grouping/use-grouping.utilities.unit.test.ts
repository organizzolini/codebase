import { describe, expect, it } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { toGroupingSearch } from "./use-grouping.utilities";

describe(toGroupingSearch, () => {
  it("drops an empty grouping and starts over at the first page", () => {
    expect(
      toGroupingSearch({ page: 4 }, [], {
        effectiveFilter: EMPTY_EVENT_FILTER,
        fields: [],
      }),
    ).toStrictEqual({ group: undefined, page: undefined });
  });
});
