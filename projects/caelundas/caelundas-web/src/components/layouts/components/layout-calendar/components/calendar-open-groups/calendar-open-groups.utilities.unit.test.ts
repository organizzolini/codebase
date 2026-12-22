import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { toPlacedGroups } from "./calendar-open-groups.utilities";

import type { PlacedGroupsView } from "./calendar-open-groups.types";

const PLACE = "a2026-03-10";
const KEPT = createRecord("kept", "2026-03-09T10:00:00Z");
const LEFT = createRecord("left", "2026-03-09T11:00:00Z");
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

describe(toPlacedGroups, () => {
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
      [createLoadedGroup("Aspect", { events: [LEFT, KEPT], spanCounts: [1] })],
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

    expect(node?.pending).toStrictEqual({ count: 2, kind: "events" });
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
});
