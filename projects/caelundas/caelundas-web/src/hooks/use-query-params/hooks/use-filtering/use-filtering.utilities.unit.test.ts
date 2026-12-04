import { describe, expect, it } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { toFilteringSearch } from "./use-filtering.utilities";

describe(toFilteringSearch, () => {
  it("writes the filter and starts over at the first page", () => {
    expect(
      toFilteringSearch({ page: 4 }, EMPTY_EVENT_FILTER, EMPTY_EVENT_FILTER),
    ).toStrictEqual({ filter: EMPTY_EVENT_FILTER, page: undefined });
  });
});
