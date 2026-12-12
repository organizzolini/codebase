import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { groupKey } from "../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../testing/calendar/calendar-records";

import { useEventGroups } from "./use-event-groups";

import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CellGroupOrdering } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

const { buildCalendarGroups, buildEventGroups, orderEventGroups } = renderHook(
  () => useEventGroups(),
).result.current;

const DEFAULT_GROUPING = [{ field: "tag:*", tags: ["a"] }];
const DAY = "2026-03-03T10:00:00Z";
// The roots as the API lists them: Sign, Body, Aspect, Lunar; Body is flagged out of default grouping, so it comes after the rest.
const ROOTS = new Map([
  ["Aspect", 2],
  ["Body", 5],
  ["Lunar", 3],
  ["Sign", 0],
]);
const PLAIN: CellGroupOrdering = {
  aggregates: [],
  fields: [],
  isSorted: false,
  roots: ROOTS,
};

function labels(nodes: readonly EventGroupNode[]): string[] {
  return nodes.map((group) => group.label);
}

function withSorts(
  aggregates: readonly QuerySortLevel[],
  isSorted = false,
): CellGroupOrdering {
  return { ...PLAIN, aggregates, isSorted };
}

describe(useEventGroups, () => {
  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useEventGroups());
    const first = { ...result.current };

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroups());

    expect(result.current).toStrictEqual({
      buildCalendarGroups: expect.any(Function),
      buildEventGroups,
      orderEventGroups,
    });
  });

  describe(orderEventGroups, () => {
    function node(id: string, children: EventGroupNode[] = []): EventGroupNode {
      return {
        children,
        count: 1,
        events: [],
        id,
        key: id,
        label: id,
        level: 0,
        path: [id],
      };
    }

    const ids = (nodes: readonly EventGroupNode[]): string[] =>
      nodes.map((current) => current.id);
    const nodes = (): EventGroupNode[] => [
      node("/0:mars", [node("/0:mars/1:b"), node("/0:mars/1:a")]),
      node("/0:venus"),
      node("/0:moon"),
    ];

    it("leaves the groups as built when the API gave no order", () => {
      expect(ids(orderEventGroups(nodes(), undefined))).toStrictEqual([
        "/0:mars",
        "/0:venus",
        "/0:moon",
      ]);
      expect(ids(orderEventGroups(nodes(), null))).toStrictEqual([
        "/0:mars",
        "/0:venus",
        "/0:moon",
      ]);
    });

    it("orders every level as the API listed its groups", () => {
      const [mars, ...rest] = orderEventGroups(nodes(), [
        { id: "/0:venus" },
        {
          children: [{ id: "/0:mars/1:a" }, { id: "/0:mars/1:b" }],
          id: "/0:mars",
        },
        { id: "/0:moon" },
      ]).toReversed();

      expect(ids(rest.toReversed())).toStrictEqual(["/0:venus", "/0:mars"]);
      expect(mars?.id).toBe("/0:moon");
      expect(
        ids(
          orderEventGroups(nodes(), [
            { id: "/0:venus" },
            {
              children: [{ id: "/0:mars/1:a" }, { id: "/0:mars/1:b" }],
              id: "/0:mars",
            },
          ])[1]?.children ?? [],
        ),
      ).toStrictEqual(["/0:mars/1:a", "/0:mars/1:b"]);
    });

    it("puts a group the API did not list last, keeping built order among those", () => {
      expect(ids(orderEventGroups(nodes(), [{ id: "/0:moon" }]))).toStrictEqual(
        ["/0:moon", "/0:mars", "/0:venus"],
      );
    });
  });

  describe(buildCalendarGroups, () => {
    it("falls an event under every root it carries, the roots the data flags as grouping by default first", () => {
      const groups = buildCalendarGroups(
        [createRecord("a", DAY, DAY, ["Body", "Duration", "Sign"])],
        DEFAULT_GROUPING,
        PLAIN,
      );

      expect(labels(groups)).toStrictEqual(["Sign", "Body", "Duration"]);
      expect(groups.map((group) => group.events.length)).toStrictEqual([
        1, 1, 1,
      ]);
    });

    it("orders the roots as the API lists them, not alphabetically", () => {
      expect(
        labels(
          buildCalendarGroups(
            [createRecord("a", DAY, DAY, ["Aspect", "Lunar", "Sign"])],
            DEFAULT_GROUPING,
            PLAIN,
          ),
        ),
      ).toStrictEqual(["Sign", "Aspect", "Lunar"]);
    });

    it("falls under a root of attributes as under any other", () => {
      expect(
        labels(
          buildCalendarGroups(
            [createRecord("a", DAY, DAY, ["Body", "Temporality"])],
            DEFAULT_GROUPING,
            PLAIN,
          ),
        ),
      ).toStrictEqual(["Body", "Temporality"]);
    });

    it("orders by the roots only at the first level of the default grouping", () => {
      const record = createRecord("a", DAY, DAY, ["Aspect", "Sign"]);

      expect(
        labels(buildCalendarGroups([record], [{ field: "tag:*" }], PLAIN)),
      ).toStrictEqual(["Sign", "Aspect"]);
      expect(
        labels(
          buildCalendarGroups([record], [{ depth: 1, field: "tag:*" }], PLAIN),
        ),
      ).toStrictEqual(["Aspect", "Sign"]);
      expect(
        labels(buildCalendarGroups([record], [{ field: "tag:body" }], PLAIN)),
      ).toStrictEqual(["Aspect", "Sign"]);
    });

    it("falls under every key of the first level of a grouping the user picked", () => {
      expect(
        labels(
          buildCalendarGroups(
            [createRecord("a", DAY, DAY, ["Body", "Sign"])],
            [{ field: "tag:body" }],
            PLAIN,
          ),
        ),
      ).toStrictEqual(["Body", "Sign"]);
    });

    it("falls under every picked tag it has a key for, one above another alike", () => {
      const key = (
        id: string,
        path: string,
      ): CalendarEventRecord["groups"][number][number] =>
        groupKey({ key: id, label: id, path, rank: path });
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
        labels(
          buildCalendarGroups(
            [record],
            [{ field: "tag:body", tags: ["planet", "jupiter"] }],
            PLAIN,
          ),
        ),
      ).toStrictEqual(["planet", "inner", "jupiter"]);
    });

    it("writes a derived key as a heading reads it, not as the API keys it", () => {
      const derived = (key: string): CalendarEventRecord => ({
        ...createRecord("a", DAY),
        groups: [[groupKey({ key, label: null, path: null })]],
      });
      const nameOf = (field: string, key: string): string[] =>
        labels(buildCalendarGroups([derived(key)], [{ field }], PLAIN));

      expect(nameOf("weekday", "1")).toStrictEqual(["Monday"]);
      expect(nameOf("end-hour", "15")).toStrictEqual(["3 PM"]);
      expect(nameOf("month", "2027-07")).toStrictEqual(["July 2027"]);
    });

    it("orders derived groups by their key, not their heading", () => {
      const derived = (id: string, key: string): CalendarEventRecord => ({
        ...createRecord(id, DAY),
        groups: [[groupKey({ key, label: null, path: null })]],
      });

      expect(
        labels(
          buildCalendarGroups(
            [derived("a", "5"), derived("b", "1"), derived("c", "0")],
            [{ field: "weekday" }],
            PLAIN,
          ),
        ),
      ).toStrictEqual(["Sunday", "Monday", "Friday"]);
    });

    it("names the group of events with none", () => {
      expect(
        labels(
          buildCalendarGroups(
            [{ ...createRecord("a", DAY), groups: [] }],
            DEFAULT_GROUPING,
            PLAIN,
          ),
        ),
      ).toStrictEqual(["No Tags"]);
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
      const [group] = buildCalendarGroups(
        [deeper],
        [{ field: "tag:*", tags: ["a"] }, { field: "t" }],
        PLAIN,
      );

      expect(group?.children.map((child) => child.key)).toStrictEqual(["fire"]);
    });

    it("splits events into groups in the order of the roots, each in every group it has a key for", () => {
      const groups = buildCalendarGroups(
        [
          createRecord("a", DAY, DAY, ["Sign"]),
          createRecord("b", DAY, DAY, ["Aspect"]),
          createRecord("c", DAY, DAY, ["Body", "Aspect"]),
        ],
        DEFAULT_GROUPING,
        PLAIN,
      );

      expect(labels(groups)).toStrictEqual(["Sign", "Aspect", "Body"]);
      expect(groups.map((group) => group.events.length)).toStrictEqual([
        1, 2, 1,
      ]);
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
      const count = (sortDirection: "ASC" | "DESC"): QuerySortLevel => ({
        sortDirection,
        sortKey: "COUNT",
      });
      const order = (options: CellGroupOrdering): string[] =>
        labels(buildCalendarGroups(events, DEFAULT_GROUPING, options));

      it("keeps the tag order with no sort", () => {
        expect(order(PLAIN)).toStrictEqual(["Sign", "Aspect", "Body"]);
      });

      it("orders the groups by count when the sort is by count", () => {
        expect(order(withSorts([count("DESC")]))).toStrictEqual([
          "Body",
          "Aspect",
          "Sign",
        ]);
        expect(order(withSorts([count("ASC")]))).toStrictEqual([
          "Sign",
          "Aspect",
          "Body",
        ]);
      });

      it("lets an earlier event sort win over a later count, and a count win over a later event sort", () => {
        // An event sort ends the sorts that measure a group.
        expect(order(withSorts([], true))).toStrictEqual([
          "Sign",
          "Aspect",
          "Body",
        ]);
        expect(order(withSorts([count("DESC")], true))).toStrictEqual([
          "Body",
          "Aspect",
          "Sign",
        ]);
      });

      it("keeps the order the events came in when the sort is by an event key", () => {
        expect(order(withSorts([], true))).toStrictEqual([
          "Sign",
          "Aspect",
          "Body",
        ]);
        expect(
          labels(
            buildCalendarGroups(
              events.toReversed(),
              DEFAULT_GROUPING,
              withSorts([], true),
            ),
          ),
        ).toStrictEqual(["Body", "Aspect", "Sign"]);
      });

      it("keeps the order at every level, the keyless group last", () => {
        const deeper = (id: string, sub?: string): CalendarEventRecord => ({
          ...createRecord(id, DAY, DAY, ["Aspect"]),
          groups: [
            [groupKey({ key: "root", label: "Aspect", path: "Aspect" })],
            sub === undefined
              ? []
              : [groupKey({ key: sub, label: sub, path: sub })],
          ],
        });
        const [group] = buildCalendarGroups(
          [deeper("a"), deeper("b", "zed"), deeper("c", "alpha")],
          [{ field: "tag:a" }, { field: "tag:b" }],
          withSorts([], true),
        );

        expect(labels(group?.children ?? [])).toStrictEqual([
          "zed",
          "alpha",
          "No tag:b",
        ]);
      });
    });

    it("puts the events with no group last", () => {
      const groups = buildCalendarGroups(
        [
          { ...createRecord("a", DAY), groups: [] },
          createRecord("b", DAY, DAY, ["Sign"]),
          { ...createRecord("c", DAY), groups: [] },
        ],
        DEFAULT_GROUPING,
        PLAIN,
      );

      expect(labels(groups)).toStrictEqual(["Sign", "No Tags"]);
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
      const groups = buildCalendarGroups(
        [red, blue, blue2, plain],
        DEFAULT_GROUPING,
        { ...PLAIN, colors: new Map([["id-Sign", "green"]]) },
      );

      expect(
        Object.fromEntries(groups.map((group) => [group.label, group.color])),
      ).toStrictEqual({
        Aspect: "blue",
        Lunar: undefined,
        Sign: "green",
      });
    });

    it("colors the groups beneath a group too", () => {
      const record = createRecord("a", DAY);
      const [group] = buildCalendarGroups(
        [
          {
            ...record,
            color: "red",
            groups: [
              ...record.groups,
              [groupKey({ key: "k", label: "K", path: "K" })],
            ],
          },
        ],
        [{ field: "tag:*", tags: ["a"] }, { field: "tag:x" }],
        PLAIN,
      );

      expect(group?.children[0]?.color).toBe("red");
    });

    it("leaves none of its groups colored without colors", () => {
      expect(
        buildCalendarGroups(
          [{ ...createRecord("a", DAY), groups: [] }],
          DEFAULT_GROUPING,
          PLAIN,
        )[0]?.color,
      ).toBeUndefined();
    });

    it("falls back through a key's path and label, and its key, to name and order a group", () => {
      const bare = (id: string, key: object): CalendarEventRecord => ({
        ...createRecord(id, DAY),
        groups: [[groupKey({ key: id, label: null, path: null, ...key })]],
      });
      const groups = buildCalendarGroups(
        [
          bare("b", {}),
          bare("a", { path: "Zed" }),
          bare("c", { label: "Cee", rank: "0" }),
          { ...createRecord("none", DAY), groups: [] },
          { ...createRecord("none2", DAY), groups: [] },
        ],
        [{ field: "tag:body" }],
        PLAIN,
      );

      expect(labels(groups)).toStrictEqual(["b", "c", "a", "No tag:body"]);
      expect(groups.at(-1)?.events).toHaveLength(2);
    });

    it("names a tie of colors by the first met", () => {
      const events = [
        { ...createRecord("a", DAY), color: "red" },
        { ...createRecord("b", DAY), color: "blue" },
        { ...createRecord("c", DAY), color: null },
      ];

      expect(
        buildCalendarGroups(events, DEFAULT_GROUPING, PLAIN)[0]?.color,
      ).toBe("red");
    });

    it("returns no groups for no grouping", () => {
      expect(
        buildCalendarGroups([createRecord("a", DAY)], [], PLAIN),
      ).toStrictEqual([]);
    });
  });
});
