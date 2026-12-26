import { renderHook } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { facetValue } from "../../../../../../../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../../../../../../../testing/calendar/calendar-facets";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useAttributeIndex } from "../use-attribute-index/use-attribute-index";

import { useEventGroupKeys } from "./use-event-group-keys";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  AttributeIndex,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

const { createAttributeIndex } = renderHook(() => useAttributeIndex()).result
  .current;
const { ownerOfTimeKey, readGroupKeys } = renderHook(() => useEventGroupKeys())
  .result.current;
const NO_ATTRIBUTES: AttributeIndex = {
  fieldByValue: new Map(),
  nodes: new Map(),
};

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

describe(useEventGroupKeys, () => {
  beforeAll(async () => {
    ATTRIBUTES = createAttributeIndex(
      createEventGroupFields(await findFixtureFacets()),
    );
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupKeys());

    expect(result.current).toStrictEqual({
      ownerOfTimeKey: expect.any(Function),
      readGroupKeys: expect.any(Function),
    });
  });

  describe("readGroupKeys", () => {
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

  describe("ownerOfTimeKey", () => {
    it("identifies the owning period only when the key value matches the canonical format", () => {
      expect(ownerOfTimeKey("year-2026")).toBe("year");
      expect(ownerOfTimeKey("month-2026-03")).toBe("month");
      expect(ownerOfTimeKey("week-2026-03-01")).toBe("week");
      expect(ownerOfTimeKey("day-2026-03-04")).toBe("day");
      expect(ownerOfTimeKey("weekday-3")).toBe("weekday");
      expect(ownerOfTimeKey("hour-09")).toBe("hour");
      expect(ownerOfTimeKey("end-month-2026-04")).toBe("end-month");
      expect(ownerOfTimeKey("end-decade-2020")).toBe("end-decade");
      expect(ownerOfTimeKey("century-1900")).toBe("century");
      expect(ownerOfTimeKey("decade-1995")).toBeUndefined();
      expect(ownerOfTimeKey("century-1950")).toBeUndefined();
      expect(ownerOfTimeKey("during_day-2026-03-04")).toBeUndefined();

      expect(ownerOfTimeKey("day_solstice")).toBeUndefined();
      expect(ownerOfTimeKey("duration-hours")).toBeUndefined();
      expect(ownerOfTimeKey("hour-25")).toBeUndefined();
      expect(ownerOfTimeKey("month-2026-13")).toBeUndefined();
      expect(ownerOfTimeKey("weekday-7")).toBeUndefined();
      expect(ownerOfTimeKey("body-mars")).toBeUndefined();
    });
  });

  describe("matchTimeEntry", () => {
    it("derives period keys and matches specific keys across edges", () => {
      const event = makeEvent({
        durationMinutes: 90,
        end: new Date("2026-04-05T23:45:00.000Z"),
        start: new Date("2026-03-04T15:20:00.000Z"),
      });

      expect(readGroupKeys(event, ["day"], NO_ATTRIBUTES)).toStrictEqual([
        "day-2026-03-04",
      ]);
      expect(readGroupKeys(event, ["end-month"], NO_ATTRIBUTES)).toStrictEqual([
        "end-month-2026-04",
      ]);
      expect(readGroupKeys(event, ["decade"], NO_ATTRIBUTES)).toStrictEqual([
        "decade-2020",
      ]);
      expect(
        readGroupKeys(event, ["end-century"], NO_ATTRIBUTES),
      ).toStrictEqual(["end-century-2000"]);
      expect(
        readGroupKeys(event, ["month-2026-03"], NO_ATTRIBUTES),
      ).toStrictEqual(["month-2026-03"]);
      expect(
        readGroupKeys(event, ["month-2026-04"], NO_ATTRIBUTES),
      ).toStrictEqual([]);
    });
  });

  describe("an open edge", () => {
    const open = makeEvent({
      durationMinutes: Infinity,
      end: OPEN_END,
      start: OPEN_START,
    });

    it.each([
      "century",
      "day",
      "decade",
      "hour",
      "month",
      "week",
      "weekday",
      "year",
    ])("is in no %s", (period) => {
      expect(readGroupKeys(open, [period], NO_ATTRIBUTES)).toStrictEqual([]);
      expect(
        readGroupKeys(open, [`end_${period}`], NO_ATTRIBUTES),
      ).toStrictEqual([]);
    });

    it("is in no period of an open edge, and leaves the other edge its own", () => {
      const ended = { ...open, end: new Date("2026-04-05T23:45:00.000Z") };

      expect(readGroupKeys(ended, ["day"], NO_ATTRIBUTES)).toStrictEqual([]);
      expect(readGroupKeys(ended, ["end-year"], NO_ATTRIBUTES)).toStrictEqual([
        "end-year-2026",
      ]);
    });
  });

  describe("a key from the event's own start", () => {
    // 2026-03-04 is a Wednesday; the record carries no local day of its own.
    it("reads the week and the year of an event without a cached local day", () => {
      const event = makeEvent();

      expect(readGroupKeys(event, ["week"], NO_ATTRIBUTES)).toStrictEqual([
        "week-2026-03-01",
      ]);
      expect(readGroupKeys(event, ["year"], NO_ATTRIBUTES)).toStrictEqual([
        "year-2026",
      ]);
    });
  });
});
