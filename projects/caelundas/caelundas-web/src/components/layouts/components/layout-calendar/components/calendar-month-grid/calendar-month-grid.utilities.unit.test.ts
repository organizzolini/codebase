import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { getMonthGrid } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { toPlacedGroups } from "../calendar-open-groups/calendar-open-groups.utilities";

import {
  isCounted,
  toBandView,
  toCellView,
  toMonthSpans,
} from "./calendar-month-grid.utilities";

import type { LoadedGroup } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  BandGroupsView,
  DayGroupsView,
} from "../../layout-calendar.types";

const DAY = "2026-03-10";
const MONTH = { first: "2026-03-01", last: "2026-03-31" };
const WEEK = { first: "2026-03-08", last: "2026-03-14" };
const SPANS = [MONTH, WEEK];
const VIEW = {
  colorOf: undefined,
  colors: undefined,
  expanded: new Set<string>(),
  failed: new Set<string>(),
  leftOut: WEEK,
  spans: SPANS,
  timeZone: "UTC",
};

/** A day cell's groups, as the cell reads them. */
function toDayGroups(
  groups: readonly LoadedGroup[],
  day: string,
  view: Readonly<DayGroupsView>,
): EventGroupNode[] {
  return toPlacedGroups(groups, toCellView(day, view));
}

describe("calendar month grid utilities", () => {
  describe(toCellView, () => {
    it("keeps the groups with events that day, counting that day's alone", () => {
      const groups = [
        createLoadedGroup("Aspect", { days: { "2026-03-11": 5, [DAY]: 2 } }),
        createLoadedGroup("Sign", { days: { "2026-03-11": 1 } }),
      ];

      expect(toDayGroups(groups, DAY, VIEW)).toMatchObject([
        { count: 2, id: "/0:Aspect", label: "Aspect" },
      ]);
    });

    it("draws a year's month as it draws a day, less what runs through its quarter", () => {
      const quarter = { first: "2026-01-01", last: "2026-03-31" };
      const view = {
        ...VIEW,
        expanded: new Set(["2026-03/0:Aspect"]),
        leftOut: quarter,
        spans: [quarter],
      };
      const events = [
        createRecord("within", "2026-02-27T10:00:00Z", "2026-03-02T10:00:00Z"),
        createRecord("before", "2026-02-27T10:00:00Z"),
        createRecord("through", "2025-12-31T10:00:00Z", "2026-04-02T10:00:00Z"),
      ];
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { "2026-03": 2 },
            events,
            spanCounts: [1],
          }),
        ],
        "2026-03",
        view,
      );

      expect(node?.count).toBe(1);
      expect(node?.events.map(({ id }) => id)).toStrictEqual(["within"]);
    });

    it("gives a closed group no children and no events", () => {
      const events = [createRecord("a", "2026-03-10T10:00:00Z")];
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            children: [
              createLoadedGroup("Fire", { days: { [DAY]: 1 }, level: 1 }),
            ],
            days: { [DAY]: 1 },
            events,
          }),
        ],
        DAY,
        VIEW,
      );

      expect(node?.children).toStrictEqual([]);
      expect(node?.events).toStrictEqual([]);
    });

    it("holds an open group's children that have events that day", () => {
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            children: [
              createLoadedGroup("Fire", { days: { [DAY]: 1 }, level: 1 }),
              createLoadedGroup("Earth", {
                days: { "2026-03-11": 1 },
                level: 1,
              }),
            ],
            days: { "2026-03-11": 1, [DAY]: 1 },
          }),
        ],
        DAY,
        { ...VIEW, expanded: new Set(["/0:Aspect"]) },
      );

      expect(node?.children.map(({ label }) => label)).toStrictEqual(["Fire"]);
    });

    it("lists an open group's events that run through the day, colored when asked", () => {
      const through = createRecord(
        "through",
        "2026-03-09T10:00:00Z",
        "2026-03-11T10:00:00Z",
      );
      const before = createRecord("before", "2026-03-01T10:00:00Z");
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 1 },
            events: [through, before],
          }),
        ],
        DAY,
        {
          ...VIEW,
          colorOf: () => "red",
          expanded: new Set(["/0:Aspect"]),
        },
      );

      expect(node?.events).toStrictEqual([{ ...through, color: "red" }]);
    });

    it("gives a nested group with no color of its own its parent's", () => {
      const [parent] = toDayGroups(
        [
          createLoadedGroup("Aries", {
            children: [
              createLoadedGroup("Saturn", { days: { [DAY]: 1 }, level: 1 }),
              createLoadedGroup("Mars", { days: { [DAY]: 1 }, level: 1 }),
            ],
            days: { [DAY]: 2 },
          }),
        ],
        DAY,
        {
          ...VIEW,
          colors: new Map([
            ["Aries", "purple"],
            ["Mars", "red"],
          ]),
          expanded: new Set(["/0:Aries"]),
        },
      );

      expect(parent?.color).toBe("purple");
      expect(parent?.children.map(({ color }) => color)).toStrictEqual([
        "purple",
        "red",
      ]);
    });

    it("draws nothing for groups the API counted no days for", () => {
      expect(
        toDayGroups([createLoadedGroup("Aspect")], DAY, VIEW),
      ).toStrictEqual([]);
    });
  });

  describe("a cell's pending contents", () => {
    const OPEN = { ...VIEW, expanded: new Set(["/0:Aspect"]) };

    it("gives an open group whose subgroups are unread three pending groups", () => {
      const [node] = toDayGroups(
        [
          {
            ...createLoadedGroup("Aspect", { days: { [DAY]: 2 } }),
            hasChildren: true,
          },
        ],
        DAY,
        OPEN,
      );

      expect(node).toMatchObject({
        children: [],
        pending: { kind: "groups" },
      });
    });

    it("gives an open leaf with no events read as many pending events as it has that day, not its whole count", () => {
      const [node] = toDayGroups(
        [createLoadedGroup("Aspect", { days: { "2026-03-11": 5, [DAY]: 2 } })],
        DAY,
        OPEN,
      );

      expect(node).toMatchObject({
        count: 2,
        pending: { kind: "events" },
      });
    });

    it("caps an open leaf's pending events at five", () => {
      const [node] = toDayGroups(
        [createLoadedGroup("Aspect", { days: { [DAY]: 9 } })],
        DAY,
        OPEN,
      );

      expect(node?.pending).toStrictEqual({ kind: "events" });
    });

    it("gives a loaded open leaf no pending contents", () => {
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 1 },
            events: [createRecord("a", "2026-03-10T10:00:00Z")],
          }),
        ],
        DAY,
        OPEN,
      );

      expect(node).not.toHaveProperty("pending");
    });

    it("gives a closed group no pending contents", () => {
      const [node] = toDayGroups(
        [createLoadedGroup("Aspect", { days: { [DAY]: 2 } })],
        DAY,
        VIEW,
      );

      expect(node).not.toHaveProperty("pending");
    });

    it("gives a failed open group no pending contents", () => {
      const [node] = toDayGroups(
        [createLoadedGroup("Aspect", { days: { [DAY]: 2 } })],
        DAY,
        {
          ...OPEN,
          failed: new Set(["/0:Aspect"]),
        },
      );

      expect(node).not.toHaveProperty("pending");
    });

    it("adds no node for a placeholder, which is drawn inside its group", () => {
      expect(
        toDayGroups(
          [createLoadedGroup("Aspect", { days: { [DAY]: 2 } })],
          DAY,
          OPEN,
        ),
      ).toHaveLength(1);
    });
  });

  describe("what a cell leaves to the bars", () => {
    const OPEN = { ...VIEW, expanded: new Set(["/0:Aspect"]) };

    it("leaves the events through its week or month out of its count and events", () => {
      const month = createRecord(
        "month",
        "2026-02-20T00:00:00Z",
        "2026-04-10T00:00:00Z",
      );
      const week = createRecord(
        "week",
        "2026-03-08T01:00:00Z",
        "2026-03-14T23:00:00Z",
      );
      const other = createRecord("other", "2026-03-10T10:00:00Z");
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 3 },
            events: [month, week, other],
            spanCounts: [1, 2],
          }),
        ],
        DAY,
        OPEN,
      );

      expect(node).toMatchObject({ count: 1, events: [{ id: "other" }] });
    });

    it("draws no group whose events the bars all draw", () => {
      expect(
        toDayGroups(
          [
            createLoadedGroup("Aspect", {
              days: { [DAY]: 2 },
              spanCounts: [1, 2],
            }),
          ],
          DAY,
          VIEW,
        ),
      ).toStrictEqual([]);
    });

    it("sizes an open leaf's placeholders from what is left to it", () => {
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 5 },
            spanCounts: [1, 3],
          }),
        ],
        DAY,
        OPEN,
      );

      expect(node?.pending).toStrictEqual({ kind: "events" });
    });

    it("leaves a day outside the month the events through the grid, which the month's bar draws", () => {
      // April 2nd is in the week of March 29th, which ends on April 4th.
      const week = { first: "2026-03-29", last: "2026-04-04" };
      const view = {
        ...VIEW,
        expanded: new Set(["/0:Aspect"]),
        leftOut: week,
        spans: [{ first: "2026-03-01", last: "2026-04-04" }, week],
      };
      // From before the grid to past it, so the month's bar draws it.
      const across = createRecord(
        "across",
        "2026-02-20T00:00:00Z",
        "2026-04-10T12:00:00Z",
      );
      // From within the grid to the 2nd, so the day draws it.
      const tail = createRecord(
        "tail",
        "2026-03-20T00:00:00Z",
        "2026-04-02T12:00:00Z",
      );
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { "2026-04-02": 2 },
            events: [across, tail],
            spanCounts: [1, 1],
          }),
        ],
        "2026-04-02",
        view,
      );

      expect(node).toMatchObject({ count: 1, events: [{ id: "tail" }] });
    });
  });

  describe(toBandView, () => {
    const BAND: BandGroupsView = {
      ...VIEW,
      expanded: new Set(["/0:Aspect"]),
      kind: "month",
      leftOut: undefined,
      span: MONTH,
    };
    const WEEK_BAND: BandGroupsView = {
      ...BAND,
      kind: "week",
      leftOut: MONTH,
      span: WEEK,
    };
    const month = createRecord(
      "month",
      "2026-03-01T00:00:00Z",
      "2026-03-31T23:00:00Z",
    );
    const week = createRecord(
      "week",
      "2026-03-08T01:00:00Z",
      "2026-03-14T23:00:00Z",
    );
    // Ends late on Friday, so it misses Saturday.
    const short = createRecord(
      "short",
      "2026-03-08T01:00:00Z",
      "2026-03-13T23:00:00Z",
    );
    const group = createLoadedGroup("Aspect", {
      events: [month, week, short],
      spanCounts: [1, 2],
    });

    it("counts and lists the events through the month, in the month's place", () => {
      const view = toBandView(BAND);

      expect(view.place).toBe("m2026-03-01");
      expect(toPlacedGroups([group], view)).toMatchObject([
        { count: 1, events: [{ id: "month" }] },
      ]);
    });

    it("counts and lists the events through a week, leaving out the month's", () => {
      const view = toBandView(WEEK_BAND);

      expect(view.place).toBe("w2026-03-08");
      expect(toPlacedGroups([group], view)).toMatchObject([
        { count: 1, events: [{ id: "week" }] },
      ]);
    });

    it("draws no group with nothing running through its span", () => {
      expect(
        toPlacedGroups(
          [createLoadedGroup("Aspect", { spanCounts: [1, 1] })],
          toBandView(WEEK_BAND),
        ),
      ).toStrictEqual([]);
    });

    it("counts an event ending at midnight on that day, as the API does", () => {
      const midnight = createRecord(
        "midnight",
        "2026-03-08T01:00:00Z",
        "2026-03-14T00:00:00Z",
      );

      expect(toBandView(WEEK_BAND).holds(midnight, group)).toBe(true);
    });

    it("counts an instant on its own day", () => {
      const instant = createRecord("instant", "2026-03-09T00:00:00Z");

      expect(
        toBandView({
          ...BAND,
          span: { first: "2026-03-09", last: "2026-03-09" },
        }).holds(instant, group),
      ).toBe(true);
    });
  });

  describe(toMonthSpans, () => {
    it("asks for the whole grid, then each of its weeks", () => {
      // March 2026 starts on a Sunday, and its grid runs on to April 4th.
      expect(
        toMonthSpans(getMonthGrid(new Date("2026-03-10T12:00:00Z"))),
      ).toStrictEqual([
        { first: "2026-03-01", last: "2026-04-04" },
        { first: "2026-03-01", last: "2026-03-07" },
        { first: "2026-03-08", last: "2026-03-14" },
        { first: "2026-03-15", last: "2026-03-21" },
        { first: "2026-03-22", last: "2026-03-28" },
        { first: "2026-03-29", last: "2026-04-04" },
      ]);
    });
  });

  describe(isCounted, () => {
    it("is true only when every span wanted was counted", () => {
      expect(isCounted(SPANS, [WEEK, MONTH])).toBe(true);
      expect(
        isCounted(SPANS, [{ first: "2026-03-01", last: "2026-03-07" }]),
      ).toBe(false);
      expect(isCounted(undefined, [MONTH])).toBe(false);
    });
  });

  it("opens a group on its own day alone", () => {
    const groups = [
      createLoadedGroup("Parent", {
        children: [
          createLoadedGroup("Child", {
            days: { "2026-03-04": 1, [DAY]: 1 },
            level: 1,
          }),
        ],
        days: { "2026-03-04": 1, [DAY]: 1 },
      }),
    ];
    const view = { ...VIEW, expanded: new Set([`${DAY}/0:Parent`]) };

    expect(toDayGroups(groups, DAY, view)[0]?.children).toHaveLength(1);
    expect(toDayGroups(groups, "2026-03-04", view)[0]?.children).toHaveLength(
      0,
    );
  });
});
