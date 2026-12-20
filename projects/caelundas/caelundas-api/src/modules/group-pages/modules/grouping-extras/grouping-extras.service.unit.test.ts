import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import { createTagIndex } from "../../../../../testing/tags/tag-index";
import { CalendarEventTagEntity } from "../../../events/events.entities";
import { GroupingPeriodsService } from "../../../events/modules/grouping/modules/grouping-periods/grouping-periods.service";

import { GroupingExtrasService } from "./grouping-extras.service";

import type { EventRecord } from "../../../events/events.types";
import type { GroupNode } from "../../../events/modules/grouping/grouping.types";

const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const PLANET = "0199b1a0-0000-7000-8000-000000000003";
const MARS = "0199b1a0-0000-7000-8000-000000000001";
const RETROGRADE = "0199b1a0-0000-7000-8000-000000000004";
const ROOT_KEY = "body";
const PLANET_KEY = "body_planet";

/** The tag columns' graph: Body / Planet / Mars / Retrograde. */
const INDEX = createTagIndex([
  {
    children: [
      {
        children: [
          {
            children: [
              {
                id: RETROGRADE,
                key: "body_planet_mars_retrograde",
                name: "Retrograde",
              },
            ],
            id: MARS,
            key: "body_planet_mars",
            name: "Mars",
          },
        ],
        id: PLANET,
        key: PLANET_KEY,
        name: "Planet",
      },
    ],
    id: ROOT,
    key: ROOT_KEY,
    name: "Body",
  },
]);

/** An event's tag entry for Mars, and Retrograde beneath it. */
const MARS_TAG = Object.assign(new CalendarEventTagEntity(), {
  depth: 2,
  id: MARS,
  name: "Mars",
  path: "Body / Planet / Mars",
  slug: "mars",
});
const RETROGRADE_TAG = Object.assign(new CalendarEventTagEntity(), {
  depth: 3,
  id: RETROGRADE,
  name: "Retrograde",
  path: "Body / Planet / Mars / Retrograde",
  slug: "retrograde",
});

/** An event with the fields a test sets, at one midnight instant by default. */
function event(id: string, fields: Partial<EventRecord> = {}): EventRecord {
  return createEventRecord({ id, ...fields });
}

/** A group holding the events, as the tree builds it. */
function group(events: EventRecord[]): GroupNode {
  return {
    children: [],
    count: events.length,
    events,
    hasChildren: false,
    id: "group",
    key: null,
    label: "Group",
    level: 0,
    rank: "",
  };
}

const service = new GroupingExtrasService(new GroupingPeriodsService());

describe(GroupingExtrasService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingExtrasService, {
      providers: [GroupingPeriodsService],
    });

    expect(instance).toBeInstanceOf(GroupingExtrasService);
  });

  describe("countColumns", () => {
    it("counts the name column as the group's own count, and a position column as none", async () => {
      expect.hasAssertions();

      const node = group([event("a"), event("b")]);

      expect(
        service.countColumns(node, ["name", "group", "number"], {
          index: await INDEX,
          timeZone: "UTC",
        }),
      ).toStrictEqual([2, 0, 0]);
    });

    it("counts the distinct start and end times, to the minute", async () => {
      expect.hasAssertions();

      const node = group([
        event("a", {
          end: new Date("2026-03-01T10:00:00.000Z"),
          start: new Date("2026-03-01T09:00:00.000Z"),
        }),
        event("b", {
          end: new Date("2026-03-01T10:00:00.000Z"),
          start: new Date("2026-03-01T09:00:00.000Z"),
        }),
        event("c", {
          end: new Date("2026-03-01T10:00:00.000Z"),
          start: new Date("2026-03-01T10:30:00.000Z"),
        }),
      ]);

      expect(
        service.countColumns(node, ["start", "end"], {
          index: await INDEX,
          timeZone: "UTC",
        }),
      ).toStrictEqual([2, 1]);
    });

    it("counts the distinct durations in minutes", async () => {
      expect.hasAssertions();

      const node = group([
        event("a", { durationMinutes: 60 }),
        event("b", { durationMinutes: 60 }),
        event("c", { durationMinutes: 90 }),
      ]);

      expect(
        service.countColumns(node, ["duration"], {
          index: await INDEX,
          timeZone: "UTC",
        }),
      ).toStrictEqual([2]);
    });

    it("counts the distinct tag labels beneath a tag column's path", async () => {
      expect.hasAssertions();

      const node = group([
        event("a", {
          allTagIds: new Set([MARS]),
          directTagIds: [MARS],
          tags: [MARS_TAG],
        }),
        event("b", {
          allTagIds: new Set([MARS, PLANET, RETROGRADE]),
          directTagIds: [RETROGRADE],
          tags: [RETROGRADE_TAG],
        }),
        event("c"),
        event("d", {
          allTagIds: new Set([MARS]),
          directTagIds: [MARS],
          tags: [MARS_TAG],
        }),
      ]);

      // Planet's labels: "Mars" and "Mars / Retrograde"; Body's: "Planet / Mars" and "Planet / Mars / Retrograde".
      expect(
        service.countColumns(node, [PLANET_KEY, `tag:${ROOT_KEY}`], {
          index: await INDEX,
          timeZone: "UTC",
        }),
      ).toStrictEqual([2, 2]);
    });

    it("counts no values for a column the graph does not know", async () => {
      expect.hasAssertions();

      const node = group([event("a", { tags: [MARS_TAG] })]);

      expect(
        service.countColumns(node, ["unknown"], {
          index: await INDEX,
          timeZone: "UTC",
        }),
      ).toStrictEqual([0]);
    });
  });

  describe("countDays", () => {
    it("counts an event once on each day it spans, days ascending", () => {
      expect.hasAssertions();

      const node = group([
        event("b", { endLocalDay: "2026-03-02", startLocalDay: "2026-03-02" }),
        event("a", { endLocalDay: "2026-03-03", startLocalDay: "2026-03-01" }),
      ]);

      expect(service.countDays(node)).toStrictEqual([
        { count: 1, day: "2026-03-01" },
        { count: 2, day: "2026-03-02" },
        { count: 1, day: "2026-03-03" },
      ]);
    });

    it("counts two events on one day as two", () => {
      expect.hasAssertions();

      const node = group([
        event("a", { endLocalDay: "2026-03-01", startLocalDay: "2026-03-01" }),
        event("b", { endLocalDay: "2026-03-01", startLocalDay: "2026-03-01" }),
      ]);

      expect(service.countDays(node)).toStrictEqual([
        { count: 2, day: "2026-03-01" },
      ]);
    });

    it("answers no days for a group with no events", () => {
      expect.hasAssertions();

      expect(service.countDays(group([]))).toStrictEqual([]);
    });
  });
});
