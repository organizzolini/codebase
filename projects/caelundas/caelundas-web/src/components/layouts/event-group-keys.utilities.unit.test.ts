import { beforeAll, describe, expect, it } from "vitest";

import { facetValue } from "../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../testing/calendar/calendar-facets";
import { createEventGroupFields } from "../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  createAttributeIndex,
  readGroupKeys,
} from "./event-group-keys.utilities";

import type { CalendarEventRecord } from "../calendar-frame/events-api.types";
import type {
  AttributeIndex,
  EventGroupField,
} from "../query-bar/hooks/use-group-query/event-groups.types";

let ATTRIBUTES: AttributeIndex = { fieldByValue: new Map(), nodes: new Map() };

function makeAttributeField(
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

function makeEvent(
  overrides: Partial<CalendarEventRecord> & {
    attributeIds?: readonly string[];
    end?: Date;
    start?: Date;
  } = {},
): CalendarEventRecord {
  const start = overrides.start ?? new Date("2026-03-04T15:20:00.000Z");
  const end = overrides.end ?? start;
  const { attributeIds = [], ...rest } = overrides;

  return {
    attributes: attributeIds.map((id) => ({
      depth: 1,
      id,
      name: id,
      names: [id],
      path: id,
    })),
    color: null,
    durationMinutes: Math.floor((end.getTime() - start.getTime()) / 60_000),
    end,
    id: "event-1",
    name: "Event",
    note: "",
    start,
    timezone: "UTC",
    ...rest,
  };
}

describe("event group keys utilities", () => {
  beforeAll(async () => {
    ATTRIBUTES = createAttributeIndex(
      createEventGroupFields(await findFixtureFacets()),
    );
  });

  describe(createAttributeIndex, () => {
    it("lists each field over its values, in rank order", () => {
      expect(ATTRIBUTES.nodes.get("body")?.children).toStrictEqual([
        "body-sun",
        "body-mercury",
        "body-venus",
        "body-mars",
        "body-saturn",
      ]);
      expect(ATTRIBUTES.nodes.get("body-mars")?.children).toStrictEqual([]);
      expect(ATTRIBUTES.fieldByValue.get("body-mars")).toBe("body");
    });
  });

  describe(readGroupKeys, () => {
    describe("attribute levels", () => {
      it("answers every value of a field an event carries, in rank order", () => {
        const conjunction = makeEvent({
          attributeIds: ["simple-aspect-conjunct", "body-mars", "body-venus"],
        });

        expect(readGroupKeys(conjunction, ["body"], ATTRIBUTES)).toStrictEqual([
          "body-venus",
          "body-mars",
        ]);
        expect(
          readGroupKeys(conjunction, ["simple-aspect"], ATTRIBUTES),
        ).toStrictEqual(["simple-aspect-conjunct"]);
      });

      it("returns empty when an event carries no value of the field", () => {
        const fieldOnly = makeEvent({ attributeIds: ["body"] });

        expect(readGroupKeys(fieldOnly, ["body"], ATTRIBUTES)).toStrictEqual(
          [],
        );
      });

      it("matches a value directly", () => {
        const mars = makeEvent({ attributeIds: ["body-mars"] });
        const venus = makeEvent({ attributeIds: ["body-venus"] });

        expect(readGroupKeys(mars, ["body-mars"], ATTRIBUTES)).toStrictEqual([
          "body-mars",
        ]);
        expect(readGroupKeys(venus, ["body-mars"], ATTRIBUTES)).toStrictEqual(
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

        expect(readGroupKeys(event, ["year"], ATTRIBUTES)).toStrictEqual([
          "year-2026",
        ]);
        expect(readGroupKeys(event, ["month"], ATTRIBUTES)).toStrictEqual([
          "month-2026-03",
        ]);
        expect(readGroupKeys(event, ["week"], ATTRIBUTES)).toStrictEqual([
          "week-2026-03-01",
        ]);
        expect(readGroupKeys(event, ["day"], ATTRIBUTES)).toStrictEqual([
          "day-2026-03-04",
        ]);
        expect(readGroupKeys(event, ["weekday"], ATTRIBUTES)).toStrictEqual([
          "weekday-3",
        ]);
        expect(readGroupKeys(event, ["hour"], ATTRIBUTES)).toStrictEqual([
          "hour-10",
        ]);
      });

      it("derives local start day and hour from start and timezone when startLocalDay/Hour are absent", () => {
        // 2026-03-05T02:30Z is 2026-03-04 21:30 EST in America/New_York.
        const event = makeEvent({
          end: new Date("2026-03-05T05:15:00.000Z"),
          start: new Date("2026-03-05T02:30:00.000Z"),
          timezone: "America/New_York",
        });

        expect(readGroupKeys(event, ["day"], ATTRIBUTES)).toStrictEqual([
          "day-2026-03-04",
        ]);
        expect(readGroupKeys(event, ["hour"], ATTRIBUTES)).toStrictEqual([
          "hour-21",
        ]);
        // 2026-03-05T05:15Z is 2026-03-05 00:15 EST in America/New_York (midnight hour = 00).
        expect(readGroupKeys(event, ["end-day"], ATTRIBUTES)).toStrictEqual([
          "end-day-2026-03-05",
        ]);
        expect(readGroupKeys(event, ["end-hour"], ATTRIBUTES)).toStrictEqual([
          "end-hour-00",
        ]);
      });

      it("emits end-edge period keys", () => {
        // Spans from Wed 2026-03-04 to Sun 2026-04-05 (weekday 0, week of 2026-04-05) in UTC.
        const event = makeEvent({
          end: new Date("2026-04-05T23:45:00.000Z"),
          start: new Date("2026-03-04T15:20:00.000Z"),
          timezone: "UTC",
        });

        expect(readGroupKeys(event, ["end-year"], ATTRIBUTES)).toStrictEqual([
          "end-year-2026",
        ]);
        expect(readGroupKeys(event, ["end-month"], ATTRIBUTES)).toStrictEqual([
          "end-month-2026-04",
        ]);
        expect(readGroupKeys(event, ["end-week"], ATTRIBUTES)).toStrictEqual([
          "end-week-2026-04-05",
        ]);
        expect(readGroupKeys(event, ["end-day"], ATTRIBUTES)).toStrictEqual([
          "end-day-2026-04-05",
        ]);
        expect(readGroupKeys(event, ["end-weekday"], ATTRIBUTES)).toStrictEqual(
          ["end-weekday-0"],
        );
        expect(readGroupKeys(event, ["end-hour"], ATTRIBUTES)).toStrictEqual([
          "end-hour-23",
        ]);
      });

      it("emits decade and century keys on either side of their boundary", () => {
        const turn = makeEvent({
          end: new Date("2000-01-01T12:00:00.000Z"),
          start: new Date("1999-12-31T12:00:00.000Z"),
          timezone: "UTC",
        });

        expect(
          ["decade", "end-decade", "century", "end-century"].flatMap((level) =>
            readGroupKeys(turn, [level], ATTRIBUTES),
          ),
        ).toStrictEqual([
          "decade-1990",
          "end-decade-2000",
          "century-1900",
          "end-century-2000",
        ]);
      });

      it("matches a specific single time key when the event falls in it, else empty", () => {
        const event = makeEvent({
          end: new Date("2026-03-04T15:20:00.000Z"),
          start: new Date("2026-03-04T15:20:00.000Z"),
          timezone: "UTC",
        });

        expect(
          readGroupKeys(event, ["month-2026-03"], ATTRIBUTES),
        ).toStrictEqual(["month-2026-03"]);
        expect(
          readGroupKeys(event, ["month-2026-04"], ATTRIBUTES),
        ).toStrictEqual([]);
      });
    });

    describe("multi-entry levels", () => {
      it("returns matched entries from a multi-attribute level in rank order", () => {
        const event = makeEvent({ attributeIds: ["body-mars", "body-venus"] });

        expect(
          readGroupKeys(
            event,
            ["body-mars", "body-venus", "body-saturn"],
            ATTRIBUTES,
          ),
        ).toStrictEqual(["body-venus", "body-mars"]);
      });

      it("matches a field an event has a value of", () => {
        const event = makeEvent({
          attributeIds: ["simple-aspect-conjunct", "body-mars"],
        });

        expect(
          readGroupKeys(event, ["simple-aspect", "body", "sign"], ATTRIBUTES),
        ).toStrictEqual(["body", "simple-aspect"]);
      });

      it("returns matched entries from a multi-time-key level", () => {
        const spanning = makeEvent({
          end: new Date("2026-04-02T00:00:00.000Z"),
          start: new Date("2026-03-30T00:00:00.000Z"),
          timezone: "UTC",
        });

        expect(
          readGroupKeys(
            spanning,
            ["month-2026-03", "month-2026-04"],
            ATTRIBUTES,
          ),
        ).toStrictEqual(["month-2026-03"]);
        expect(
          readGroupKeys(
            spanning,
            ["end-month-2026-03", "end-month-2026-04"],
            ATTRIBUTES,
          ),
        ).toStrictEqual(["end-month-2026-04"]);
      });

      it("orders matches of several fields by the fields' rank", () => {
        const event = makeEvent({
          attributeIds: ["simple-aspect-square", "body-mars"],
        });

        expect(
          readGroupKeys(
            event,
            ["simple-aspect-square", "body-mars"],
            ATTRIBUTES,
          ),
        ).toStrictEqual(["body-mars", "simple-aspect-square"]);
      });

      it("matches attribute keys that share a time-period prefix instead of swallowing them as time keys", () => {
        const prefixedAttributes = createAttributeIndex([
          makeAttributeField("cycle", "Cycle", [
            { id: "day_solstice", name: "Solstice" },
            { id: "hour_golden", name: "Golden Hour" },
          ]),
        ]);
        const event = makeEvent({
          attributeIds: ["day_solstice", "hour_golden"],
        });

        expect(
          readGroupKeys(event, ["day_solstice"], prefixedAttributes),
        ).toStrictEqual(["day_solstice"]);
        expect(
          readGroupKeys(event, ["hour_golden"], prefixedAttributes),
        ).toStrictEqual(["hour_golden"]);
        expect(
          readGroupKeys(
            event,
            ["day_solstice", "hour_golden"],
            prefixedAttributes,
          ),
        ).toStrictEqual(["day_solstice", "hour_golden"]);
        expect(
          readGroupKeys(
            makeEvent({ attributeIds: ["day_solstice"] }),
            ["day_solstice"],
            ATTRIBUTES,
          ),
        ).toStrictEqual(["day_solstice"]);
      });
    });

    describe("unmatched events", () => {
      it("returns an empty list when an event matches none of the level entries", () => {
        const unattributed = makeEvent({ attributeIds: [] });

        expect(readGroupKeys(unattributed, ["body"], ATTRIBUTES)).toStrictEqual(
          [],
        );
        expect(
          readGroupKeys(unattributed, ["body-mars", "body-venus"], ATTRIBUTES),
        ).toStrictEqual([]);
        expect(readGroupKeys(unattributed, [], ATTRIBUTES)).toStrictEqual([]);
        expect(
          readGroupKeys(unattributed, ["unknown_attribute"], ATTRIBUTES),
        ).toStrictEqual([]);
      });
    });
  });

  describe("a level of slugs", () => {
    it("groups by every value of the level's field", () => {
      const conjunction = makeEvent({
        attributeIds: ["body-mars", "body-venus", "body-type-planet"],
      });

      expect(readGroupKeys(conjunction, ["body"], ATTRIBUTES)).toStrictEqual([
        "body-venus",
        "body-mars",
      ]);
      expect(readGroupKeys(conjunction, ["sign"], ATTRIBUTES)).toStrictEqual(
        [],
      );
    });

    it("keeps to the picked values, and makes one group of a field among others", () => {
      const conjunction = makeEvent({
        attributeIds: ["body-mars", "body-venus"],
      });

      expect(
        readGroupKeys(conjunction, ["body-mars"], ATTRIBUTES),
      ).toStrictEqual(["body-mars"]);
      expect(
        readGroupKeys(conjunction, ["body", "sign"], ATTRIBUTES),
      ).toStrictEqual(["body"]);
    });

    it("resolves derived time fields", () => {
      const event = makeEvent({
        end: new Date("2026-04-05T23:45:00.000Z"),
        start: new Date("2026-03-04T15:20:00.000Z"),
        timezone: "UTC",
      });

      expect(readGroupKeys(event, ["end-month"], ATTRIBUTES)).toStrictEqual([
        "end-month-2026-04",
      ]);
    });
  });
});
