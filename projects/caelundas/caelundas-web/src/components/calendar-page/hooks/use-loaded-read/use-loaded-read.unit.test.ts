import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { toRecord } from "../../../../../testing/calendar/calendar-api/calendar-group-levels";
import { createLoadedMetrics } from "../../../../../testing/metrics/loaded-metrics";
import { emptyStore } from "../../components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "../../components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";

import { useLoadedRead } from "./use-loaded-read";

import type { GroupTree } from "../../components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

const { findLoadedFor, findPagePlace, findTotal } = renderHook(() =>
  useLoadedRead(),
).result.current;

describe(useLoadedRead, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLoadedRead());

    expect(result.current).toStrictEqual({
      findLoadedFor: expect.any(Function),
      findPagePlace: expect.any(Function),
      findTotal: expect.any(Function),
    });
  });

  describe("findPagePlace", () => {
    const TOP_PAGE = { count: 3, page: 2, size: 10, total: 25 };
    const TABLE_PAGE = { count: 1, page: 1, size: 10, total: 4 };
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

  describe("findTotal", () => {
    const page = { count: 3, page: 1, size: 10, total: 25 };
    const groups = {
      query: {} as GroupTree["query"],
      store: {
        ...emptyStore("tree"),
        levels: new Map([[TOP_LEVEL, { nodes: [], page }]]),
      },
    };
    const events = [toRecord(0), toRecord(1)];

    it.each<[string, number, Parameters<typeof findTotal>[0]]>([
      [
        "every page's events on an ungrouped table",
        25,
        { events, groups: null, layout: "table", page },
      ],
      [
        "the top level's groups when grouped, over any events beside them",
        25,
        { events, groups, layout: "calendar-week", page: null },
      ],
      [
        "the events of a layout that reads no groups",
        2,
        { events, groups: null, layout: "skyfield", page: null },
      ],
    ])("counts %s", (_name, total, loaded) => {
      expect(findTotal(loaded, loaded.layout ?? "table")).toBe(total);
    });

    it("counts none from a load that was for another layout", () => {
      expect(
        findTotal({ events, groups, layout: "charts", page: null }, "table"),
      ).toBeUndefined();
    });
  });

  describe("findLoadedFor", () => {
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
