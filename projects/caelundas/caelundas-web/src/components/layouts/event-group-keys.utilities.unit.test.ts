import { beforeAll, describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../testing/calendar/calendar-facets";
import { DAG_FIXTURE_TAGS } from "../../../testing/calendar/calendar-fixture";
import { createEventGroupFields } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  createTagTree,
  readGroupKeys,
  readLevelGroupKeys,
} from "./event-group-keys.utilities";

import type { CalendarEventRecord } from "../calendar-frame/events-api.types";
import type {
  EventGroupField,
  TagTree,
} from "../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

let TAGS: TagTree = { ancestors: new Map(), nodes: new Map() };
let DAG_TAGS: TagTree = { ancestors: new Map(), nodes: new Map() };

function makeEvent(
  overrides: Partial<CalendarEventRecord> & {
    end?: Date;
    start?: Date;
    tagIds?: readonly string[];
  } = {},
): CalendarEventRecord {
  const start = overrides.start ?? new Date("2026-03-04T15:20:00.000Z");
  const end = overrides.end ?? start;
  const { tagIds = [], ...rest } = overrides;

  return {
    color: null,
    durationMinutes: Math.floor((end.getTime() - start.getTime()) / 60_000),
    end,
    id: "event-1",
    name: "Event",
    note: "",
    start,
    tags: tagIds.map((id, depth) => ({
      depth,
      id,
      name: id,
      path: id,
    })),
    timezone: "UTC",
    ...rest,
  };
}

function makeTagField(
  id: string,
  label: string,
  values: readonly { depth: number; id: string; name: string; path: string }[],
): EventGroupField {
  return {
    description: label,
    id: `tag:${id}`,
    label,
    levels: [],
    menus: {
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
    },
    nodes: [],
    options: [],
    values: values.map((value) => ({
      alsoUnder: [],
      count: 1,
      icon: null,
      isDefaultGroup: true,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      label: value.name,
      note: null,
      ...value,
    })),
  };
}

describe("event group keys utilities", () => {
  beforeAll(async () => {
    TAGS = createTagTree(createEventGroupFields(await findFixtureFacets()));
    DAG_TAGS = createTagTree(
      createEventGroupFields(
        await findFixtureFacets({ tags: DAG_FIXTURE_TAGS }),
      ),
    );
  });

  describe(createTagTree, () => {
    it("stores full root-prefixed paths on descendants without double-prefixing", () => {
      expect(TAGS.nodes.get("body")?.path).toBe("Body");
      expect(TAGS.nodes.get("body_planet_mars")?.path).toBe("Body / Mars");
      expect(TAGS.nodes.get("aspect_simple_major")?.path).toBe(
        "Aspect / Simple / Major",
      );

      const alreadyPrefixed = createTagTree([
        makeTagField("body", "Body", [
          {
            depth: 1,
            id: "body_planet_mars",
            name: "Mars",
            path: "Body / Mars",
          },
        ]),
      ]);

      expect(alreadyPrefixed.nodes.get("body_planet_mars")?.path).toBe(
        "Body / Mars",
      );
    });

    it("selects the shortest primary path and retains all paths for multi-parent tags", () => {
      const venus = DAG_TAGS.nodes.get("body_planet_venus");
      const mars = DAG_TAGS.nodes.get("body_planet_mars");

      expect(venus?.path).toBe("Body / Venus");
      expect(venus?.paths).toStrictEqual([
        "Body / Venus",
        "Body / Benefic / Venus",
      ]);
      expect(mars?.path).toBe("Body / Mars");
      expect(mars?.paths).toStrictEqual([
        "Body / Mars",
        "Body / Malefic / Mars",
      ]);
    });
  });

  describe(readGroupKeys, () => {
    describe("tag levels", () => {
      it("expands a parent tag to its direct children matched by an event's tags", () => {
        const conjunction = makeEvent({
          tagIds: [
            "aspect_harmonic_harmonic-1_conjunct",
            "body_planet_venus",
            "body_planet_mars",
          ],
        });

        expect(readGroupKeys(conjunction, ["body"], TAGS)).toStrictEqual([
          "body_planet_mars",
          "body_planet_venus",
        ]);
        expect(readGroupKeys(conjunction, ["aspect"], TAGS)).toStrictEqual([
          "aspect_simple",
        ]);
        expect(
          readGroupKeys(conjunction, ["aspect_simple"], TAGS),
        ).toStrictEqual(["aspect_simple_major"]);
        expect(
          readGroupKeys(conjunction, ["aspect_simple_major"], TAGS),
        ).toStrictEqual(["aspect_harmonic_harmonic-1_conjunct"]);
      });

      it("returns empty when an event carries only the parent tag and no child beneath it", () => {
        const parentOnly = makeEvent({ tagIds: ["body"] });

        expect(readGroupKeys(parentOnly, ["body"], TAGS)).toStrictEqual([]);
      });

      it("matches a leaf tag directly when the entry has no children", () => {
        const mars = makeEvent({ tagIds: ["body_planet_mars"] });
        const venus = makeEvent({ tagIds: ["body_planet_venus"] });

        expect(readGroupKeys(mars, ["body_planet_mars"], TAGS)).toStrictEqual([
          "body_planet_mars",
        ]);
        expect(readGroupKeys(venus, ["body_planet_mars"], TAGS)).toStrictEqual(
          [],
        );
      });
    });

    describe("time levels on every edge", () => {
      it("emits start-edge period keys using the event's local day, hour, and duration", () => {
        // 2026-03-04 is a Wednesday (weekday 3); Sunday of that week is 2026-03-01.
        const event = makeEvent({
          durationMinutes: 90,
          end: new Date("2026-03-04T16:50:00.000Z"),
          start: new Date("2026-03-04T15:20:00.000Z"),
          startLocalDay: "2026-03-04",
          startLocalHour: 10,
          timezone: "America/New_York",
        });

        expect(readGroupKeys(event, ["year"], TAGS)).toStrictEqual([
          "year_2026",
        ]);
        expect(readGroupKeys(event, ["month"], TAGS)).toStrictEqual([
          "month_2026_03",
        ]);
        expect(readGroupKeys(event, ["week"], TAGS)).toStrictEqual([
          "week_2026_03_01",
        ]);
        expect(readGroupKeys(event, ["day"], TAGS)).toStrictEqual([
          "day_2026_03_04",
        ]);
        expect(readGroupKeys(event, ["weekday"], TAGS)).toStrictEqual([
          "weekday_3",
        ]);
        expect(readGroupKeys(event, ["hour"], TAGS)).toStrictEqual(["hour_10"]);
        expect(readGroupKeys(event, ["duration"], TAGS)).toStrictEqual([
          "duration_hours",
        ]);
      });

      it("derives local start day and hour from start and timezone when startLocalDay/Hour are absent", () => {
        // 2026-03-05T02:30Z is 2026-03-04 21:30 EST in America/New_York.
        const event = makeEvent({
          end: new Date("2026-03-05T05:15:00.000Z"),
          start: new Date("2026-03-05T02:30:00.000Z"),
          timezone: "America/New_York",
        });

        expect(readGroupKeys(event, ["day"], TAGS)).toStrictEqual([
          "day_2026_03_04",
        ]);
        expect(readGroupKeys(event, ["hour"], TAGS)).toStrictEqual(["hour_21"]);
        // 2026-03-05T05:15Z is 2026-03-05 00:15 EST in America/New_York (midnight hour = 00).
        expect(readGroupKeys(event, ["end_day"], TAGS)).toStrictEqual([
          "end_day_2026_03_05",
        ]);
        expect(readGroupKeys(event, ["end_hour"], TAGS)).toStrictEqual([
          "end_hour_00",
        ]);
      });

      it("emits end-edge period keys and accepts legacy hyphenated prefixes", () => {
        // Spans from Wed 2026-03-04 to Sun 2026-04-05 (weekday 0, week of 2026-04-05) in UTC.
        const event = makeEvent({
          end: new Date("2026-04-05T23:45:00.000Z"),
          start: new Date("2026-03-04T15:20:00.000Z"),
          timezone: "UTC",
        });

        expect(readGroupKeys(event, ["end_year"], TAGS)).toStrictEqual([
          "end_year_2026",
        ]);
        expect(readGroupKeys(event, ["end_month"], TAGS)).toStrictEqual([
          "end_month_2026_04",
        ]);
        expect(readGroupKeys(event, ["end-month"], TAGS)).toStrictEqual([
          "end_month_2026_04",
        ]);
        expect(readGroupKeys(event, ["end_week"], TAGS)).toStrictEqual([
          "end_week_2026_04_05",
        ]);
        expect(readGroupKeys(event, ["end_day"], TAGS)).toStrictEqual([
          "end_day_2026_04_05",
        ]);
        expect(readGroupKeys(event, ["end_weekday"], TAGS)).toStrictEqual([
          "end_weekday_0",
        ]);
        expect(readGroupKeys(event, ["end_hour"], TAGS)).toStrictEqual([
          "end_hour_23",
        ]);
      });

      it("emits every covered period for during_* levels across multi-day, multi-week, multi-month, and multi-year spans", () => {
        const acrossMonths = makeEvent({
          end: new Date("2026-03-02T12:00:00.000Z"),
          start: new Date("2026-02-27T12:00:00.000Z"),
          timezone: "UTC",
        });

        expect(
          readGroupKeys(acrossMonths, ["during_month"], TAGS),
        ).toStrictEqual(["during_month_2026_02", "during_month_2026_03"]);
        expect(
          readGroupKeys(acrossMonths, ["during_week"], TAGS),
        ).toStrictEqual(["during_week_2026_02_22", "during_week_2026_03_01"]);
        expect(readGroupKeys(acrossMonths, ["during_day"], TAGS)).toStrictEqual(
          [
            "during_day_2026_02_27",
            "during_day_2026_02_28",
            "during_day_2026_03_01",
            "during_day_2026_03_02",
          ],
        );
        expect(readGroupKeys(acrossMonths, ["during-day"], TAGS)).toStrictEqual(
          [
            "during_day_2026_02_27",
            "during_day_2026_02_28",
            "during_day_2026_03_01",
            "during_day_2026_03_02",
          ],
        );

        const acrossYears = makeEvent({
          end: new Date("2027-01-02T00:00:00.000Z"),
          start: new Date("2026-12-30T00:00:00.000Z"),
          timezone: "UTC",
        });

        expect(readGroupKeys(acrossYears, ["during_year"], TAGS)).toStrictEqual(
          ["during_year_2026", "during_year_2027"],
        );
      });

      it("classifies every duration bucket", () => {
        const cases: readonly [number, string][] = [
          [0, "duration_instant"],
          [45, "duration_minutes"],
          [120, "duration_hours"],
          [2880, "duration_days"],
          [20_000, "duration_weeks"],
          [50_000, "duration_months"],
        ];

        for (const [durationMinutes, expected] of cases) {
          expect(
            readGroupKeys(makeEvent({ durationMinutes }), ["duration"], TAGS),
          ).toStrictEqual([expected]);
        }
      });

      it("matches a specific single time key when the event falls in it, else empty", () => {
        const event = makeEvent({
          end: new Date("2026-03-04T15:20:00.000Z"),
          start: new Date("2026-03-04T15:20:00.000Z"),
          timezone: "UTC",
        });

        expect(readGroupKeys(event, ["month_2026_03"], TAGS)).toStrictEqual([
          "month_2026_03",
        ]);
        expect(readGroupKeys(event, ["month_2026_04"], TAGS)).toStrictEqual([]);
      });
    });

    describe("multi-entry levels", () => {
      it("returns matched entries from a multi-tag level in path order", () => {
        const event = makeEvent({
          tagIds: ["body_planet_venus", "body_planet_mars"],
        });

        expect(
          readGroupKeys(
            event,
            ["body_planet_venus", "body_planet_mars", "body_planet_saturn"],
            TAGS,
          ),
        ).toStrictEqual(["body_planet_mars", "body_planet_venus"]);
      });

      it("matches ancestors in a multi-entry tag level", () => {
        const event = makeEvent({
          tagIds: ["aspect_harmonic_harmonic-1_conjunct", "body_planet_mars"],
        });

        expect(
          readGroupKeys(event, ["aspect", "body", "sign"], TAGS),
        ).toStrictEqual(["aspect", "body"]);
      });

      it("returns matched entries from a multi-time-key level", () => {
        const spanning = makeEvent({
          end: new Date("2026-04-02T00:00:00.000Z"),
          start: new Date("2026-03-30T00:00:00.000Z"),
          timezone: "UTC",
        });

        expect(
          readGroupKeys(spanning, ["month_2026_03", "month_2026_04"], TAGS),
        ).toStrictEqual(["month_2026_03"]);
        expect(
          readGroupKeys(
            spanning,
            ["during_month_2026_03", "during_month_2026_04"],
            TAGS,
          ),
        ).toStrictEqual(["during_month_2026_03", "during_month_2026_04"]);
      });

      it("orders cross-root matches by full path including root name", () => {
        const event = makeEvent({
          tagIds: ["aspect_simple", "body_planet_mars"],
        });

        expect(
          readGroupKeys(event, ["body_planet_mars", "aspect_simple"], TAGS),
        ).toStrictEqual(["aspect_simple", "body_planet_mars"]);
      });

      it("resolves multi-parent tags under both direct and alternate parents", () => {
        const venus = makeEvent({ tagIds: ["body_planet_venus"] });

        expect(readGroupKeys(venus, ["body"], DAG_TAGS)).toStrictEqual([
          "body_planet_polarity_benefic",
          "body_planet_venus",
        ]);
        expect(
          readGroupKeys(venus, ["body_planet_polarity_benefic"], DAG_TAGS),
        ).toStrictEqual(["body_planet_venus"]);
      });

      it("matches tag keys that share a time-period prefix instead of swallowing them as time keys", () => {
        const prefixedTags = createTagTree([
          makeTagField("cycle", "Cycle", [
            {
              depth: 1,
              id: "day_solstice",
              name: "Solstice",
              path: "Solstice",
            },
            {
              depth: 1,
              id: "duration_hours",
              name: "Hours Tag",
              path: "Hours Tag",
            },
          ]),
        ]);
        const event = makeEvent({
          durationMinutes: 0,
          tagIds: ["day_solstice", "duration_hours"],
        });

        expect(
          readGroupKeys(event, ["day_solstice"], prefixedTags),
        ).toStrictEqual(["day_solstice"]);
        expect(
          readGroupKeys(event, ["duration_hours"], prefixedTags),
        ).toStrictEqual(["duration_hours"]);
        expect(
          readGroupKeys(
            event,
            ["day_solstice", "duration_hours"],
            prefixedTags,
          ),
        ).toStrictEqual(["duration_hours", "day_solstice"]);
        expect(
          readGroupKeys(
            makeEvent({ tagIds: ["day_solstice"] }),
            ["day_solstice"],
            TAGS,
          ),
        ).toStrictEqual(["day_solstice"]);
      });
    });

    describe("unmatched events", () => {
      it("returns an empty list when an event matches none of the level entries", () => {
        const untagged = makeEvent({ tagIds: [] });

        expect(readGroupKeys(untagged, ["body"], TAGS)).toStrictEqual([]);
        expect(
          readGroupKeys(
            untagged,
            ["body_planet_mars", "body_planet_venus"],
            TAGS,
          ),
        ).toStrictEqual([]);
        expect(readGroupKeys(untagged, [], TAGS)).toStrictEqual([]);
        expect(readGroupKeys(untagged, ["unknown_tag"], TAGS)).toStrictEqual(
          [],
        );
      });
    });
  });

  describe(readLevelGroupKeys, () => {
    it("resolves depth > 1 with shallower-leaf fallback like GroupingService.pickByDepth", () => {
      const conjunct = makeEvent({
        tagIds: ["aspect_harmonic_harmonic-1_conjunct"],
      });
      const simpleOnly = makeEvent({ tagIds: ["aspect_simple"] });
      const marsLeaf = makeEvent({ tagIds: ["body_planet_mars"] });
      const dagVenus = makeEvent({ tagIds: ["body_planet_venus"] });

      expect(
        readLevelGroupKeys(conjunct, { depth: 2, field: "tag:aspect" }, TAGS),
      ).toStrictEqual(["aspect_simple_major"]);
      expect(
        readLevelGroupKeys(simpleOnly, { depth: 2, field: "tag:aspect" }, TAGS),
      ).toStrictEqual(["aspect_simple"]);
      expect(
        readLevelGroupKeys(marsLeaf, { depth: 2, field: "tag:body" }, TAGS),
      ).toStrictEqual(["body_planet_mars"]);
      expect(
        readLevelGroupKeys(dagVenus, { depth: 2, field: "tag:body" }, DAG_TAGS),
      ).toStrictEqual(["body_planet_venus"]);
    });

    it("matches a single explicit parent tag in level.tags without expanding its children", () => {
      const conjunct = makeEvent({
        tagIds: ["aspect_harmonic_harmonic-1_conjunct"],
      });

      expect(
        readLevelGroupKeys(
          conjunct,
          { field: "tag:*", tags: ["aspect"] },
          TAGS,
        ),
      ).toStrictEqual(["aspect"]);
      expect(
        readLevelGroupKeys(
          conjunct,
          { field: "tag:aspect", tags: ["aspect_simple"] },
          TAGS,
        ),
      ).toStrictEqual(["aspect_simple"]);
    });

    it("resolves parent levels and derived time fields including legacy prefixes", () => {
      const event = makeEvent({
        end: new Date("2026-04-05T23:45:00.000Z"),
        start: new Date("2026-03-04T15:20:00.000Z"),
        tagIds: ["aspect_harmonic_harmonic-1_conjunct"],
        timezone: "UTC",
      });

      expect(
        readLevelGroupKeys(
          event,
          { field: "tag:aspect", parent: "aspect_simple" },
          TAGS,
        ),
      ).toStrictEqual(["aspect_simple_major"]);
      expect(
        readLevelGroupKeys(event, { field: "end-month" }, TAGS),
      ).toStrictEqual(["end_month_2026_04"]);
      expect(
        readLevelGroupKeys(event, { field: "during-month" }, TAGS),
      ).toStrictEqual(["during_month_2026_03", "during_month_2026_04"]);
    });
  });
});
