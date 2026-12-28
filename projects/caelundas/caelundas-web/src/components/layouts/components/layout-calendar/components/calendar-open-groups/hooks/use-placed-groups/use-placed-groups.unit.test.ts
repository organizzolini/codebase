import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { usePlacedGroups } from "./use-placed-groups";

import type { PlacedGroupsView } from "../../calendar-open-groups.types";

const { toPlacedGroups } = renderHook(() => usePlacedGroups()).result.current;

const PLACE = "a2026-03-10";
const KEPT = createRecord("kept", "2026-03-09T10:00:00Z");
const LEFT = createRecord("left", "2026-03-09T11:00:00Z");
const PAGE = { count: 1, page: 1, size: 500, total: 1 };
const VIEW: PlacedGroupsView = {
  colorOf: undefined,
  colors: undefined,
  countOf: (group) => group.spanCounts?.[0] ?? 0,
  expanded: new Set(),
  failed: new Set(),
  holds: (event) => event.id === KEPT.id,
  place: PLACE,
};
const OPEN = { ...VIEW, expanded: new Set([`${PLACE}/0:Aspect`]) };

describe(usePlacedGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePlacedGroups());

    expect(result.current).toStrictEqual({
      toPlacedGroups: expect.any(Function),
    });
  });

  describe("toPlacedGroups", () => {
    it("draws the groups with events in the place, counting those alone", () => {
      const groups = [
        createLoadedGroup("Aspect", { spanCounts: [2, 7] }),
        createLoadedGroup("Sign", { spanCounts: [0, 1] }),
      ];

      expect(toPlacedGroups(groups, VIEW)).toMatchObject([
        { count: 2, events: [], id: "/0:Aspect" },
      ]);
    });

    it("opens a group by its place's own state, listing only the read events the place holds", () => {
      const [node] = toPlacedGroups(
        [
          createLoadedGroup("Aspect", {
            events: [LEFT, KEPT],
            spanCounts: [1],
          }),
        ],
        { ...OPEN, colorOf: () => "red" },
      );

      expect(node?.events).toStrictEqual([{ ...KEPT, color: "red" }]);
      expect(node).not.toHaveProperty("pending");
    });

    it("keeps a placeholder for each event the place counts while the group's events are unread", () => {
      const [node] = toPlacedGroups(
        [createLoadedGroup("Aspect", { spanCounts: [2] })],
        OPEN,
      );

      expect(node?.pending).toStrictEqual({ kind: "events" });
    });

    it("holds an open group's subgroups that have events in the place", () => {
      const [node] = toPlacedGroups(
        [
          createLoadedGroup("Aspect", {
            children: [
              createLoadedGroup("Fire", { level: 1, spanCounts: [1] }),
              createLoadedGroup("Earth", { level: 1, spanCounts: [0] }),
            ],
            spanCounts: [1],
          }),
        ],
        OPEN,
      );

      expect(node?.children.map(({ label }) => label)).toStrictEqual(["Fire"]);
    });

    it("lists the events its place read of its own over those read for everywhere", () => {
      const [node] = toPlacedGroups(
        [
          {
            ...createLoadedGroup("Aspect", { events: [], spanCounts: [1] }),
            placeEvents: new Map([[PLACE, { events: [KEPT], page: PAGE }]]),
          },
        ],
        OPEN,
      );

      expect(node?.events).toStrictEqual([KEPT]);
    });

    it("waits while only another place's events are read, unless its own read failed", () => {
      const groups = [
        {
          ...createLoadedGroup("Aspect", { spanCounts: [1] }),
          placeEvents: new Map([
            ["a2026-03-11", { events: [LEFT], page: PAGE }],
          ]),
        },
      ];
      const failed = new Set([`${PLACE}/0:Aspect`]);

      expect(toPlacedGroups(groups, OPEN)[0]?.pending).toStrictEqual({
        kind: "events",
      });
      expect(toPlacedGroups(groups, { ...OPEN, failed })[0]).not.toHaveProperty(
        "pending",
      );
    });
  });
});
