import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { groupKey } from "../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../testing/calendar/calendar-records";

import { useEventGroups } from "./use-event-groups";

import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CellGroupOrdering } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";

const { buildCalendarGroups, buildEventGroups, orderEventGroups } = renderHook(
  () => useEventGroups(),
).result.current;

const DEFAULT_GROUPING = [{ field: "tag:*", tags: ["a"] }];
const DAY = "2026-03-03T10:00:00Z";
const PLAIN: CellGroupOrdering = { fields: [], groupOrder: undefined };

function labels(nodes: readonly EventGroupNode[]): string[] {
  return nodes.map((group) => group.label);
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

  describe(buildCalendarGroups, () => {
    it("falls an event under every root it carries, in tag order", () => {
      const groups = buildCalendarGroups(
        [createRecord("a", DAY, DAY, ["Body", "Duration", "Sign"])],
        DEFAULT_GROUPING,
        PLAIN,
      );

      expect(labels(groups)).toStrictEqual(["Body", "Duration", "Sign"]);
      expect(groups.map((group) => group.events.length)).toStrictEqual([
        1, 1, 1,
      ]);
    });

    it("orders the roots by tag rank, as the timeline does", () => {
      expect(
        labels(
          buildCalendarGroups(
            [createRecord("a", DAY, DAY, ["Aspect", "Lunar", "Sign"])],
            DEFAULT_GROUPING,
            PLAIN,
          ),
        ),
      ).toStrictEqual(["Aspect", "Lunar", "Sign"]);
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

    it("orders every level by tag rank, the first of the default grouping too", () => {
      const record = createRecord("a", DAY, DAY, ["Aspect", "Sign"]);

      expect(
        labels(buildCalendarGroups([record], [{ field: "tag:*" }], PLAIN)),
      ).toStrictEqual(["Aspect", "Sign"]);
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

    it("splits events into groups in tag order, each in every group it has a key for", () => {
      const groups = buildCalendarGroups(
        [
          createRecord("a", DAY, DAY, ["Sign"]),
          createRecord("b", DAY, DAY, ["Aspect"]),
          createRecord("c", DAY, DAY, ["Body", "Aspect"]),
        ],
        DEFAULT_GROUPING,
        PLAIN,
      );

      expect(labels(groups)).toStrictEqual(["Aspect", "Body", "Sign"]);
      expect(groups.map((group) => group.events.length)).toStrictEqual([
        2, 1, 1,
      ]);
    });

    describe("under the API's order", () => {
      // Sign has one event, Aspect two, Body three; natural order is Aspect, Body, Sign.
      const events = [
        createRecord("a", "2026-03-03T12:00:00Z", DAY, ["Sign"]),
        createRecord("b", "2026-03-03T11:00:00Z", DAY, ["Aspect"]),
        createRecord("c", "2026-03-03T09:00:00Z", DAY, ["Aspect"]),
        createRecord("d", "2026-03-03T13:00:00Z", DAY, ["Body"]),
        createRecord("e", "2026-03-03T14:00:00Z", DAY, ["Body"]),
        createRecord("f", "2026-03-03T15:00:00Z", DAY, ["Body"]),
      ];
      const deeper = (
        id: string,
        root: string,
        sub: string,
      ): CalendarEventRecord => ({
        ...createRecord(id, DAY, DAY, [root]),
        groups: [
          [groupKey({ key: root, label: root, path: root, rank: root })],
          [groupKey({ key: sub, label: sub, path: sub, rank: sub })],
        ],
      });
      const TWO_LEVELS = [{ field: "tag:a" }, { field: "tag:b" }];
      const nested = [
        deeper("a", "sign", "x"),
        deeper("b", "sign", "y"),
        deeper("c", "aspect", "x"),
        deeper("d", "aspect", "y"),
        deeper("e", "body", "x"),
        deeper("f", "body", "y"),
      ];

      // The API's order for a tree: every level reversed from the natural one.
      const reversed = (nodes: readonly EventGroupNode[]): GroupOrder[] =>
        nodes.toReversed().map((group) => ({
          children: reversed(group.children),
          id: group.id,
        }));
      const outline = (nodes: readonly EventGroupNode[]): unknown[] =>
        nodes.map((group) => [group.id, outline(group.children)]);
      // The groups of the whole tree that the cell also has, in the whole tree's order.
      const restrict = (
        whole: readonly EventGroupNode[],
        cell: readonly EventGroupNode[],
      ): EventGroupNode[] => {
        const kept: EventGroupNode[] = [];

        for (const group of whole) {
          const match = cell.find((other) => other.id === group.id);

          if (match !== undefined) {
            kept.push({
              ...group,
              children: restrict(group.children, match.children),
            });
          }
        }

        return kept;
      };
      // The cell's tree, the one the table's order gives it, and the one as built.
      const outlinesOf = (
        all: readonly CalendarEventRecord[],
        cell: readonly CalendarEventRecord[],
        grouping: readonly EventGroupLevelInput[],
      ): { built: unknown[]; expected: unknown[]; natural: unknown[] } => {
        const groupOrder = reversed(buildEventGroups(all, grouping, []));
        const whole = orderEventGroups(
          buildEventGroups(all, grouping, []),
          groupOrder,
        );
        const built = buildCalendarGroups(cell, grouping, {
          fields: [],
          groupOrder,
        });

        return {
          built: outline(built),
          expected: outline(
            restrict(whole, buildEventGroups(cell, grouping, [])),
          ),
          natural: outline(buildEventGroups(cell, grouping, [])),
        };
      };

      it("lists a cell's groups as the table lists the whole range's, by the default grouping", () => {
        const { built, expected, natural } = outlinesOf(
          events,
          events.slice(1, 5),
          DEFAULT_GROUPING,
        );

        expect(built).toStrictEqual(expected);
        expect(built).not.toStrictEqual(natural);
      });

      it("lists a cell's groups as the table lists the whole range's, at every level", () => {
        const { built, expected, natural } = outlinesOf(
          nested,
          nested.slice(1, 6),
          TWO_LEVELS,
        );

        expect(built).toStrictEqual(expected);
        expect(built).not.toStrictEqual(natural);
      });

      it("lists the groups in tag order, the timeline's, with no order from the API", () => {
        const natural = labels(buildEventGroups(events, DEFAULT_GROUPING, []));

        expect(natural).toStrictEqual(["Aspect", "Body", "Sign"]);
        expect(
          labels(buildCalendarGroups(events, DEFAULT_GROUPING, PLAIN)),
        ).toStrictEqual(natural);
        expect(
          labels(
            buildCalendarGroups(events, DEFAULT_GROUPING, {
              ...PLAIN,
              groupOrder: null,
            }),
          ),
        ).toStrictEqual(natural);
      });

      it("puts a group the API did not list last", () => {
        const groupOrder = [{ id: "/0:id-Body" }];

        expect(
          labels(
            buildCalendarGroups(events, DEFAULT_GROUPING, {
              ...PLAIN,
              groupOrder,
            }),
          ),
        ).toStrictEqual(["Body", "Aspect", "Sign"]);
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
