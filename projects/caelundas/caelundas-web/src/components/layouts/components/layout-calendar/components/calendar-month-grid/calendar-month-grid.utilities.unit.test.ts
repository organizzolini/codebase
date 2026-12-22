import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { toPlacedGroups } from "../calendar-open-groups/calendar-open-groups.utilities";

import { toBandedGroups, toCellView } from "./calendar-month-grid.utilities";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { DayGroupsView } from "../../layout-calendar.types";

const DAY = "2026-03-10";
const VIEW = {
  banded: new Map<string, CalendarEventRecord[]>(),
  colorOf: undefined,
  colors: undefined,
  expanded: new Set<string>(),
  failed: new Set<string>(),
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
        pending: { count: 3, kind: "groups" },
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
        pending: { count: 2, kind: "events" },
      });
    });

    it("caps an open leaf's pending events at five", () => {
      const [node] = toDayGroups(
        [createLoadedGroup("Aspect", { days: { [DAY]: 9 } })],
        DAY,
        OPEN,
      );

      expect(node?.pending).toStrictEqual({ count: 5, kind: "events" });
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
        { ...OPEN, failed: new Set(["/0:Aspect"]) },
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

  describe("a cell's banded events", () => {
    it("leaves a banded event out of its group's count and events", () => {
      const band = createRecord(
        "band",
        "2026-03-08T00:00:00Z",
        "2026-03-14T00:00:00Z",
      );
      const other = createRecord("other", "2026-03-10T10:00:00Z");
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 2 },
            events: [band, other],
          }),
        ],
        DAY,
        {
          ...VIEW,
          banded: new Map([["/0:Aspect", [band]]]),
          expanded: new Set(["/0:Aspect"]),
        },
      );

      expect(node).toMatchObject({ count: 1, events: [{ id: "other" }] });
    });

    it("leaves a banded event out of a closed group's count on the days it runs through alone", () => {
      const band = createRecord(
        "band",
        "2026-03-08T00:00:00Z",
        "2026-03-14T00:00:00Z",
      );
      const groups = [
        createLoadedGroup("Aspect", { days: { "2026-03-16": 2, [DAY]: 2 } }),
      ];
      const view = { ...VIEW, banded: new Map([["/0:Aspect", [band]]]) };

      expect(toDayGroups(groups, DAY, view)).toMatchObject([{ count: 1 }]);
      expect(toDayGroups(groups, "2026-03-16", view)).toMatchObject([
        { count: 2 },
      ]);
    });

    it("draws no group whose events the bands all draw", () => {
      const band = createRecord(
        "band",
        "2026-03-08T00:00:00Z",
        "2026-03-14T00:00:00Z",
      );

      expect(
        toDayGroups(
          [createLoadedGroup("Aspect", { days: { [DAY]: 1 }, events: [band] })],
          DAY,
          { ...VIEW, banded: new Map([["/0:Aspect", [band]]]) },
        ),
      ).toStrictEqual([]);
    });
  });

  describe(toBandedGroups, () => {
    it("lists a group's events by its id, at every level", () => {
      const band = createRecord("band", "2026-03-10T10:00:00Z");
      const [parent] = toDayGroups(
        [
          createLoadedGroup("Parent", {
            children: [
              createLoadedGroup("Child", {
                days: { [DAY]: 1 },
                events: [band],
                level: 1,
              }),
            ],
            days: { [DAY]: 1 },
          }),
        ],
        DAY,
        { ...VIEW, expanded: new Set(["/0:Parent", "/1:Child"]) },
      );

      expect([
        ...toBandedGroups(parent === undefined ? [] : [parent]),
      ]).toStrictEqual([
        ["/0:Parent", []],
        ["/1:Child", [band]],
      ]);
    });

    it("holds nothing for no groups", () => {
      expect(toBandedGroups([]).size).toBe(0);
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
