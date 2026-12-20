import { describe, expect, it } from "vitest";

import { createLoadedMetrics } from "../../../../../../../testing/metrics/loaded-metrics";
import { emptyStore } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";

import { findLoadedFor, findPagePlace } from "./calendar-page-place.utilities";

import type { GroupTree } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

describe("calendar page place", () => {
  describe(findPagePlace, () => {
    const TOP_PAGE = { count: 3, limit: 10, page: 2, total: 25 };
    const TABLE_PAGE = { count: 1, limit: 10, page: 1, total: 4 };
    const groups = {
      query: {} as GroupTree["query"],
      store: {
        ...emptyStore("tree"),
        levels: new Map([[TOP_LEVEL, { nodes: [], page: TOP_PAGE }]]),
      },
    };

    it("stands on the events' page when the load read one", () => {
      expect(
        findPagePlace(
          { groups: null, layout: "table", page: TABLE_PAGE },
          "table",
        ),
      ).toBe(TABLE_PAGE);
    });

    it("stands on the top level's page for a grouped table the load was for", () => {
      expect(
        findPagePlace({ groups, layout: "table", page: null }, "table"),
      ).toBe(TOP_PAGE);
    });

    it("stands on none when the load was for another layout, whose groups are not the table's", () => {
      expect(
        findPagePlace({ groups, layout: "charts", page: null }, "table"),
      ).toBeNull();
      expect(
        findPagePlace({ groups, layout: "table", page: null }, "charts"),
      ).toBeNull();
    });

    it("stands on none without groups or events", () => {
      expect(
        findPagePlace({ groups: null, layout: "table", page: null }, "table"),
      ).toBeNull();
    });
  });

  describe(findLoadedFor, () => {
    const groups = {
      query: {} as GroupTree["query"],
      store: emptyStore("tree"),
    };
    const metrics = createLoadedMetrics();

    it("hands over the groups and metrics of a load for the layout shown", () => {
      expect(
        findLoadedFor({ groups, layout: "charts", metrics }, "charts"),
      ).toStrictEqual({ groups, metrics });
    });

    it("hands over none from a load that was for another layout", () => {
      expect(
        findLoadedFor({ groups, layout: "table", metrics }, "charts"),
      ).toStrictEqual({ groups: null, metrics: null });
    });
  });
});
