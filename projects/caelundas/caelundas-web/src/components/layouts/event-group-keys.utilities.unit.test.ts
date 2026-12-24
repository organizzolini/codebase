import { beforeAll, describe, expect, it } from "vitest";

import { facetValue } from "../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../testing/calendar/calendar-facets";
import { createEventGroupFields } from "../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { createTagIndex, readGroupKeys } from "./event-group-keys.utilities";

import type { CalendarEventRecord } from "../calendar-frame/events-api.types";
import type {
  EventGroupField,
  TagIndex,
} from "../query-bar/hooks/use-group-query/event-groups.types";

let TAGS: TagIndex = { fieldByValue: new Map(), nodes: new Map() };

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
    tags: tagIds.map((id) => ({
      depth: 1,
      id,
      name: id,
      names: [id],
      path: id,
    })),
    timezone: "UTC",
    ...rest,
  };
}

function makeTagField(
  id: string,
  label: string,
  values: readonly { id: string; name: string }[],
): EventGroupField {
  return {
    description: label,
    id,
    isDerived: false,
    label,
    menus: {
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
    },
    options: [],
    values: values.map((value) => facetValue({ count: 1, ...value })),
  };
}

describe("event group keys utilities", () => {
  beforeAll(async () => {
    TAGS = createTagIndex(createEventGroupFields(await findFixtureFacets()));
  });

  describe(createTagIndex, () => {
    it("lists each field over its values, in rank order", () => {
      expect(TAGS.nodes.get("body")?.children).toStrictEqual([
        "body_sun",
        "body_mercury",
        "body_venus",
        "body_mars",
        "body_saturn",
      ]);
      expect(TAGS.nodes.get("body_mars")?.children).toStrictEqual([]);
      expect(TAGS.fieldByValue.get("body_mars")).toBe("body");
    });
  });

  describe(readGroupKeys, () => {
    describe("tag levels", () => {
      it("answers every value of a field an event carries, in rank order", () => {
        const conjunction = makeEvent({
          tagIds: ["simple-aspect_conjunct", "body_mars", "body_venus"],
        });

        expect(readGroupKeys(conjunction, ["body"], TAGS)).toStrictEqual([
          "body_venus",
          "body_mars",
        ]);
        expect(
          readGroupKeys(conjunction, ["simple-aspect"], TAGS),
        ).toStrictEqual(["simple-aspect_conjunct"]);
      });

      it("returns empty when an event carries no value of the field", () => {
        const fieldOnly = makeEvent({ tagIds: ["body"] });

        expect(readGroupKeys(fieldOnly, ["body"], TAGS)).toStrictEqual([]);
      });

      it("matches a value directly", () => {
        const mars = makeEvent({ tagIds: ["body_mars"] });
        const venus = makeEvent({ tagIds: ["body_venus"] });

        expect(readGroupKeys(mars, ["body_mars"], TAGS)).toStrictEqual([
          "body_mars",
        ]);
        expect(readGroupKeys(venus, ["body_mars"], TAGS)).toStrictEqual([]);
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
      it("returns matched entries from a multi-tag level in rank order", () => {
        const event = makeEvent({ tagIds: ["body_mars", "body_venus"] });

        expect(
          readGroupKeys(
            event,
            ["body_mars", "body_venus", "body_saturn"],
            TAGS,
          ),
        ).toStrictEqual(["body_venus", "body_mars"]);
      });

      it("matches a field an event has a value of", () => {
        const event = makeEvent({
          tagIds: ["simple-aspect_conjunct", "body_mars"],
        });

        expect(
          readGroupKeys(event, ["simple-aspect", "body", "sign"], TAGS),
        ).toStrictEqual(["body", "simple-aspect"]);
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

      it("orders matches of several fields by the fields' rank", () => {
        const event = makeEvent({
          tagIds: ["simple-aspect_square", "body_mars"],
        });

        expect(
          readGroupKeys(event, ["simple-aspect_square", "body_mars"], TAGS),
        ).toStrictEqual(["body_mars", "simple-aspect_square"]);
      });

      it("matches tag keys that share a time-period prefix instead of swallowing them as time keys", () => {
        const prefixedTags = createTagIndex([
          makeTagField("cycle", "Cycle", [
            { id: "day_solstice", name: "Solstice" },
            { id: "duration_hours", name: "Hours Tag" },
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
        ).toStrictEqual(["day_solstice", "duration_hours"]);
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
          readGroupKeys(untagged, ["body_mars", "body_venus"], TAGS),
        ).toStrictEqual([]);
        expect(readGroupKeys(untagged, [], TAGS)).toStrictEqual([]);
        expect(readGroupKeys(untagged, ["unknown_tag"], TAGS)).toStrictEqual(
          [],
        );
      });
    });
  });

  describe("a level of slugs", () => {
    it("groups by every value of the level's field", () => {
      const conjunction = makeEvent({
        tagIds: ["body_mars", "body_venus", "body-type_planet"],
      });

      expect(readGroupKeys(conjunction, ["body"], TAGS)).toStrictEqual([
        "body_venus",
        "body_mars",
      ]);
      expect(readGroupKeys(conjunction, ["sign"], TAGS)).toStrictEqual([]);
    });

    it("keeps to the picked values, and makes one group of a field among others", () => {
      const conjunction = makeEvent({
        tagIds: ["body_mars", "body_venus"],
      });

      expect(readGroupKeys(conjunction, ["body_mars"], TAGS)).toStrictEqual([
        "body_mars",
      ]);
      expect(readGroupKeys(conjunction, ["body", "sign"], TAGS)).toStrictEqual([
        "body",
      ]);
    });

    it("resolves derived time fields including legacy prefixes", () => {
      const event = makeEvent({
        end: new Date("2026-04-05T23:45:00.000Z"),
        start: new Date("2026-03-04T15:20:00.000Z"),
        timezone: "UTC",
      });

      expect(readGroupKeys(event, ["end_month"], TAGS)).toStrictEqual([
        "end_month_2026_04",
      ]);
      expect(readGroupKeys(event, ["during_month"], TAGS)).toStrictEqual([
        "during_month_2026_03",
        "during_month_2026_04",
      ]);
    });

    it("reads a level naming periods by their hyphenated spelling", () => {
      const event = makeEvent({ end: new Date("2026-04-05T23:45:00.000Z") });

      expect(readGroupKeys(event, ["end-month"], TAGS)).toStrictEqual([
        "end_month_2026_04",
      ]);
      expect(readGroupKeys(event, ["during-month"], TAGS)).toStrictEqual([
        "during_month_2026_03",
        "during_month_2026_04",
      ]);
    });
  });
});
