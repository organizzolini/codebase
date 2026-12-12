import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  groupKey,
} from "../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../testing/calendar/calendar-records";

import { useCalendarGroups } from "./use-calendar-groups";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupKeyFieldsFragment } from "../../../graphql/generated/operations";

const {
  createGroupOf,
  getRootOrder,
  groupCalendarEvents,
  isDefaultGrouping,
  toGroupSort,
} = renderHook(() => useCalendarGroups()).result.current;

const DEFAULT_GROUPING = [{ field: "tag:*", tags: ["a"] }];
const DAY = "2026-03-03T10:00:00Z";
// The roots as the API lists them: Sign, Body, Aspect, Lunar; Body is flagged out of default grouping, so it comes after the rest.
const ROOTS = new Map([
  ["Aspect", 2],
  ["Body", 5],
  ["Lunar", 3],
  ["Sign", 0],
]);

describe(useCalendarGroups, () => {
  describe(getRootOrder, () => {
    it("places the roots as listed, those flagged out of default grouping after the rest", () => {
      expect(
        getRootOrder([
          facet({ id: "1", name: "Sign", values: [] }),
          facet({ id: "2", isDefaultGroup: false, name: "Body", values: [] }),
          facet({ id: "3", isDefaultGroup: true, name: "Aspect", values: [] }),
        ]),
      ).toStrictEqual(
        new Map([
          ["Aspect", 2],
          ["Body", 4],
          ["Sign", 0],
        ]),
      );
    });
  });

  describe(isDefaultGrouping, () => {
    it("is the first level over every tag root", () => {
      expect(isDefaultGrouping(DEFAULT_GROUPING)).toBe(true);
      expect(isDefaultGrouping([{ depth: 1, field: "tag:*" }])).toBe(false);
      expect(isDefaultGrouping([{ field: "tag:body" }])).toBe(false);
      expect(isDefaultGrouping([])).toBe(false);
    });
  });

  describe(createGroupOf, () => {
    it("falls an event under its first root the data flags as grouping by default", () => {
      const groupOf = createGroupOf(DEFAULT_GROUPING, ROOTS);

      expect(
        groupOf(createRecord("a", DAY, DAY, ["Body", "Duration", "Sign"])),
      ).toStrictEqual({
        id: "id-Sign",
        key: "id-Sign",
        label: "Sign",
      });
    });

    it("falls under the first root in the API's order, not the first alphabetically", () => {
      const groupOf = createGroupOf(DEFAULT_GROUPING, ROOTS);

      expect(
        groupOf(createRecord("a", DAY, DAY, ["Aspect", "Lunar", "Sign"])).label,
      ).toBe("Sign");
    });

    it("falls back to the first root when an event has only attributes", () => {
      expect(
        createGroupOf(
          DEFAULT_GROUPING,
          ROOTS,
        )(createRecord("a", DAY, DAY, ["Body", "Temporality"])).label,
      ).toBe("Body");
    });

    it("takes the first key of the first level of a grouping the user picked", () => {
      expect(
        createGroupOf([{ field: "tag:body" }])(
          createRecord("a", DAY, DAY, ["Body", "Sign"]),
        ).label,
      ).toBe("Body");
    });

    it("falls under the picked tag furthest down its root, not one above it", () => {
      const key = (id: string, path: string): EventGroupKeyFieldsFragment =>
        groupKey({
          key: id,
          label: id,
          path,
          rank: path,
        });
      const record = {
        ...createRecord("a", DAY),
        groups: [
          [
            key("planet", "Body / Planet"),
            key("inner", "Body / Planet / Inner"),
            key("jupiter", "Body / Planet / Inner / Jupiter"),
          ],
        ],
      };

      expect(
        createGroupOf([{ field: "tag:body", tags: ["planet", "jupiter"] }])(
          record,
        ).label,
      ).toBe("jupiter");
      expect(createGroupOf([{ field: "tag:body" }])(record).label).toBe(
        "planet",
      );
    });

    it("writes a derived key as a heading reads it, not as the API keys it", () => {
      const derived = (key: string): ReturnType<typeof createRecord> => ({
        ...createRecord("a", DAY),
        groups: [[groupKey({ key, label: null, path: null })]],
      });

      expect(createGroupOf([{ field: "weekday" }])(derived("1")).label).toBe(
        "Monday",
      );
      expect(createGroupOf([{ field: "end-hour" }])(derived("15")).label).toBe(
        "3 PM",
      );
      expect(
        createGroupOf([{ field: "month" }])(derived("2027-07")).label,
      ).toBe("July 2027");
      expect(createGroupOf([])(derived("9")).label).toBe("9");
    });

    it("orders derived groups by their key, not their heading", () => {
      const derived = (
        id: string,
        key: string,
      ): ReturnType<typeof createRecord> => ({
        ...createRecord(id, DAY),
        groups: [[groupKey({ key, label: null, path: null })]],
      });

      expect(
        groupCalendarEvents(
          [derived("a", "5"), derived("b", "1"), derived("c", "0")],
          { grouping: [{ field: "weekday" }] },
        ).map((group) => group.label),
      ).toStrictEqual(["Sunday", "Monday", "Friday"]);
    });

    it("names the group of events with none", () => {
      expect(
        createGroupOf(DEFAULT_GROUPING)({
          ...createRecord("a", DAY),
          groups: [],
        }),
      ).toStrictEqual({ id: "none", key: null, label: "Other" });
    });

    it("reads a root from a key's label when it has no path", () => {
      const record = createRecord("a", DAY);

      expect(
        createGroupOf(
          DEFAULT_GROUPING,
          ROOTS,
        )({
          ...record,
          groups: [
            [
              groupKey({ key: "k", label: "Body", path: null }),
              groupKey({ key: "j", label: "Sign", path: null }),
            ],
          ],
        }).id,
      ).toBe("j");
    });
  });

  describe(groupCalendarEvents, () => {
    it("splits events into groups in the order of the roots, each event once", () => {
      const groups = groupCalendarEvents(
        [
          createRecord("a", DAY, DAY, ["Sign"]),
          createRecord("b", DAY, DAY, ["Aspect"]),
          createRecord("c", DAY, DAY, ["Body", "Aspect"]),
        ],
        { grouping: DEFAULT_GROUPING, roots: ROOTS },
      );

      expect(groups.map((group) => group.label)).toStrictEqual([
        "Sign",
        "Aspect",
      ]);
      expect(groups.map((group) => group.events.length)).toStrictEqual([1, 2]);
    });

    describe("under a sort", () => {
      // Sign has one event, Aspect two, Body three; tag order is Sign, Aspect, Body.
      const events = [
        createRecord("a", "2026-03-03T12:00:00Z", DAY, ["Sign"]),
        createRecord("b", "2026-03-03T11:00:00Z", DAY, ["Aspect"]),
        createRecord("c", "2026-03-03T09:00:00Z", DAY, ["Aspect"]),
        createRecord("d", "2026-03-03T13:00:00Z", DAY, ["Body"]),
        createRecord("e", "2026-03-03T14:00:00Z", DAY, ["Body"]),
        createRecord("f", "2026-03-03T15:00:00Z", DAY, ["Body"]),
      ];
      const order = (sorts: Parameters<typeof toGroupSort>[0]): string[] =>
        groupCalendarEvents(events, {
          grouping: DEFAULT_GROUPING,
          ...toGroupSort(sorts, ROOTS),
        }).map((group) => group.label);

      it("keeps the tag order with no sort", () => {
        expect(order(undefined)).toStrictEqual(["Sign", "Aspect", "Body"]);
      });

      it("orders the groups by count when the sort is by count", () => {
        expect(
          order([{ sortDirection: "DESC", sortKey: "COUNT" }]),
        ).toStrictEqual(["Body", "Aspect", "Sign"]);
        expect(
          order([{ sortDirection: "ASC", sortKey: "COUNT" }]),
        ).toStrictEqual(["Sign", "Aspect", "Body"]);
      });

      it("lets an earlier event sort win over a later count, and a count win over a later event sort", () => {
        expect(
          order([
            { sortDirection: "ASC", sortKey: "START" },
            { sortDirection: "DESC", sortKey: "COUNT" },
          ]),
        ).toStrictEqual(["Sign", "Aspect", "Body"]);
        expect(
          order([
            { sortDirection: "DESC", sortKey: "COUNT" },
            { sortDirection: "ASC", sortKey: "START" },
          ]),
        ).toStrictEqual(["Body", "Aspect", "Sign"]);
      });

      it("keeps the order the events came in when the sort is by an event key", () => {
        expect(
          order([{ sortDirection: "ASC", sortKey: "START" }]),
        ).toStrictEqual(["Sign", "Aspect", "Body"]);
        expect(
          groupCalendarEvents(events.toReversed(), {
            grouping: DEFAULT_GROUPING,
            ...toGroupSort([{ sortDirection: "ASC", sortKey: "START" }], ROOTS),
          }).map((group) => group.label),
        ).toStrictEqual(["Body", "Aspect", "Sign"]);
      });

      it("reads a sort by count as no event sort, and one by start as one", () => {
        expect(
          toGroupSort([{ sortDirection: "ASC", sortKey: "COUNT" }], ROOTS),
        ).toMatchObject({
          isSorted: false,
        });
        expect(
          toGroupSort([{ sortDirection: "ASC", sortKey: "START" }], ROOTS),
        ).toMatchObject({
          isSorted: true,
        });
        expect(toGroupSort(undefined, ROOTS)).toMatchObject({
          isSorted: false,
        });
      });
    });

    it("splits by a deeper grouping level when given one", () => {
      const record = createRecord("a", DAY);
      const deeper = {
        ...record,
        groups: [
          ...record.groups,
          [
            groupKey({
              key: "fire",
              label: "Fire",
              path: "Fire",
              rank: "Fire",
            }),
          ],
        ],
      };
      const groups = groupCalendarEvents([deeper], {
        grouping: [DEFAULT_GROUPING[0] ?? { field: "tag:*" }, { field: "t" }],
        level: 1,
      });

      expect(groups.map((group) => group.id)).toStrictEqual(["fire"]);
    });

    it("puts the events with no group last", () => {
      const groups = groupCalendarEvents(
        [
          { ...createRecord("a", DAY), groups: [] },
          createRecord("b", DAY, DAY, ["Sign"]),
          { ...createRecord("c", DAY), groups: [] },
        ],
        { grouping: DEFAULT_GROUPING, roots: ROOTS },
      );

      expect(groups.map((group) => group.id)).toStrictEqual([
        "id-Sign",
        "none",
      ]);
      expect(groups[1]?.events).toHaveLength(2);
    });

    it("colors a group by its tag's color, else by the color most of its events share", () => {
      const red = { ...createRecord("a", DAY, DAY, ["Sign"]), color: "red" };
      const blue = {
        ...createRecord("b", DAY, DAY, ["Aspect"]),
        color: "blue",
      };
      const blue2 = {
        ...createRecord("c", DAY, DAY, ["Aspect"]),
        color: "blue",
      };
      const plain = createRecord("d", DAY, DAY, ["Lunar"]);
      const groups = groupCalendarEvents([red, blue, blue2, plain], {
        colors: new Map([["id-Sign", "green"]]),
        grouping: DEFAULT_GROUPING,
      });

      expect(
        Object.fromEntries(groups.map((group) => [group.label, group.color])),
      ).toStrictEqual({
        Aspect: "blue",
        Lunar: undefined,
        Sign: "green",
      });
    });

    it("leaves none of its groups colored without colors", () => {
      expect(
        groupCalendarEvents([{ ...createRecord("a", DAY), groups: [] }], {
          grouping: DEFAULT_GROUPING,
        })[0]?.color,
      ).toBeUndefined();
    });

    it("falls back through a key's rank, path and label, and a key's label, to name and order a group", () => {
      const bare = (id: string, key: object): CalendarEventRecord => ({
        ...createRecord(id, DAY),
        groups: [[groupKey({ key: id, label: null, path: null, ...key })]],
      });
      const groups = groupCalendarEvents(
        [
          bare("b", {}),
          bare("a", { path: "Zed" }),
          bare("c", { label: "Cee", rank: "0" }),
          { ...createRecord("none", DAY), groups: [] },
          { ...createRecord("none2", DAY), groups: [] },
        ],
        { grouping: [{ field: "tag:body" }] },
      );

      expect(groups.map((group) => group.label)).toStrictEqual([
        "Cee",
        "b",
        "a",
        "Other",
      ]);
      expect(groups.at(-1)?.events).toHaveLength(2);
    });

    it("names a tie of colors by the first met", () => {
      const events = [
        { ...createRecord("a", DAY), color: "red" },
        { ...createRecord("b", DAY), color: "blue" },
        { ...createRecord("c", DAY), color: null },
      ];

      expect(
        groupCalendarEvents(events, { grouping: DEFAULT_GROUPING })[0]?.color,
      ).toBe("red");
    });

    it("groups by the first level of a grouping the user picked", () => {
      const groups = groupCalendarEvents(
        [createRecord("a", DAY, DAY, ["Body", "Sign"])],
        {
          grouping: [{ field: "tag:body" }],
        },
      );

      expect(groups.map((group) => group.label)).toStrictEqual(["Body"]);
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarGroups());

    expect(result.current).toStrictEqual({
      createGroupOf: expect.any(Function),
      getRootOrder: expect.any(Function),
      groupCalendarEvents: expect.any(Function),
      isDefaultGrouping: expect.any(Function),
      toGroupSort: expect.any(Function),
    });
  });

  // groupCalendarEvents stays as it is until useGroupOrdering's orderByAggregates is made stable, in the next task.
  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useCalendarGroups());
    const { groupCalendarEvents: _groupCalendarEvents, ...first } =
      result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
