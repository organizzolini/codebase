import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../testing/calendar/calendar-records";
import { useDefaultGrouping } from "../use-default-grouping/use-default-grouping";

import { useGroupBuckets } from "./hooks/use-group-buckets/use-group-buckets";
import { useCalendarGroups } from "./use-calendar-groups";

import type {
  CalendarEventGroupKey,
  CalendarEventRecord,
} from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
const { isDefaultGrouping } = renderHook(() => useDefaultGrouping()).result
  .current;

const { getRootOrder, groupCalendarEvents } = renderHook(() =>
  useCalendarGroups(),
).result.current;
const { createGroupOf } = renderHook(() => useGroupBuckets()).result.current;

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
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarGroups());

    expect(result.current).toStrictEqual({
      createGroupOf: expect.any(Function) as unknown,
      getRootOrder: expect.any(Function) as unknown,
      groupCalendarEvents: expect.any(Function) as unknown,
    });
  });

  describe("the calendar's groups", () => {
    describe(getRootOrder, () => {
      it("places the roots as listed, those flagged out of default grouping after the rest", () => {
        expect(
          getRootOrder([
            { id: "1", name: "Sign", values: [] },
            { id: "2", isDefaultGroup: false, name: "Body", values: [] },
            { id: "3", isDefaultGroup: true, name: "Aspect", values: [] },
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
        ).toStrictEqual({ id: "id-Sign", key: "id-Sign", label: "Sign" });
      });

      it("falls under the first root in the API's order, not the first alphabetically", () => {
        const groupOf = createGroupOf(DEFAULT_GROUPING, ROOTS);

        expect(
          groupOf(createRecord("a", DAY, DAY, ["Aspect", "Lunar", "Sign"]))
            .label,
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
        const key = (id: string, path: string): CalendarEventGroupKey => ({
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
                { key: "k", label: "Body", path: null },
                { key: "j", label: "Sign", path: null },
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
        expect(groups.map((group) => group.events.length)).toStrictEqual([
          1, 2,
        ]);
      });

      it("splits by a deeper grouping level when given one", () => {
        const record = createRecord("a", DAY);
        const deeper = {
          ...record,
          groups: [
            ...record.groups,
            [{ key: "fire", label: "Fire", path: "Fire", rank: "Fire" }],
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
          groups: [[{ key: id, label: null, path: null, ...key }]],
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
          { grouping: [{ field: "tag:body" }] },
        );

        expect(groups.map((group) => group.label)).toStrictEqual(["Body"]);
      });
    });
  });
});
