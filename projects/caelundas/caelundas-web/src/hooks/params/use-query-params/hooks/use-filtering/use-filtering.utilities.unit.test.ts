import { describe, expect, it } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../testing/event-filters";
import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.constants";

import { getDefaultFilter, toFilteringSearch } from "./use-filtering.utilities";

describe("use-filtering utilities", () => {
  describe(toFilteringSearch, () => {
    it("writes the filter and starts over at the first page", () => {
      expect(
        toFilteringSearch({ page: 4 }, EMPTY_EVENT_FILTER, EMPTY_EVENT_FILTER),
      ).toStrictEqual({
        filter: EMPTY_EVENT_FILTER,
        page: undefined,
      });
    });
  });

  describe(getDefaultFilter, () => {
    it("answers the default view's filter", () => {
      const filter = filterGroup("and", fieldRule("hour", "between", [22, 23]));

      expect(
        getDefaultFilter([
          {
            description: "The events most worth a look.",
            filter,
            id: DEFAULT_VIEW_ID,
            name: "Highlights",
          },
        ]),
      ).toBe(filter);
    });

    it("answers no filter when the data has no default view", () => {
      expect(getDefaultFilter([])).toBe(EMPTY_EVENT_FILTER);
    });
  });
});
