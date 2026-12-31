import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { OPEN_END } from "../../../../../../../calendar-frame/events-api.constants";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventQueryMenu } from "./use-event-query-menu";

const {
  formatPeriodValue,
  listEventAttributes,
  readLocalHour,
  readLocalWeekday,
} = renderHook(() => useEventQueryMenu()).result.current;

describe(useEventQueryMenu, () => {
  describe(listEventAttributes, () => {
    it("lists each field the event carries, followed by its carried values", () => {
      const { fields } = createQueryValue();

      expect(
        listEventAttributes(QUERY_EVENT, fields).map((attribute) => [
          attribute.id,
          attribute.name,
        ]),
      ).toStrictEqual([
        ["body", "Body"],
        ["body-mars", "Mars"],
        ["simple-aspect", "Simple Aspect"],
        ["simple-aspect-conjunction", "Conjunction"],
      ]);
    });

    it("lists values in rank order, whatever order the event names them in, and skips fields it carries nothing of", () => {
      const fields = createEventGroupFields([
        valuedAttribute({
          id: "element",
          name: "Element",
          values: [
            attributeValue({ count: 1, id: "element-fire", name: "Fire" }),
          ],
        }),
        valuedAttribute({
          id: "body",
          name: "Body",
          values: [
            attributeValue({ count: 1, id: "body-sun", name: "Sun" }),
            attributeValue({ count: 1, id: "body-mars", name: "Mars" }),
          ],
        }),
      ]);
      const attribute = (
        id: string,
      ): (typeof QUERY_EVENT.attributes)[number] => ({
        depth: 1,
        id,
        name: id,
        names: [id],
        path: id,
      });
      const event = {
        ...QUERY_EVENT,
        attributes: [
          attribute("body-mars"),
          attribute("body-sun"),
          attribute("body-sun"),
        ],
      };

      expect(
        listEventAttributes(event, fields).map((listed) => listed.name),
      ).toStrictEqual(["Body", "Sun", "Mars"]);
    });

    it("leads each value with its symbol, told apart by its field", () => {
      const { fields } = createQueryValue();
      const mars = listEventAttributes(QUERY_EVENT, fields).find(
        (attribute) => attribute.id === "body-mars",
      );

      expect(mars?.icon).toMatchObject({
        props: { id: "body-mars", label: "Body / Mars" },
      });
    });
  });

  describe(formatPeriodValue, () => {
    it.each([
      ["year", "2026"],
      ["month", "March 2026"],
      ["week", "Week of Mar 1"],
      ["day", "Mar 4, 2026"],
      ["weekday", "Wednesday"],
      ["hour", "3 PM"],
    ] as const)("writes the %s in the event's own zone", (period, expected) => {
      expect(
        formatPeriodValue(QUERY_EVENT.start, QUERY_EVENT.timezone, period),
      ).toBe(expected);
    });
  });

  it("writes an open edge as endless, whatever the period", () => {
    expect(formatPeriodValue(OPEN_END, "UTC", "year")).toBe("∞");
  });

  describe(readLocalHour, () => {
    it("reads the hour in the zone", () => {
      expect(readLocalHour(QUERY_EVENT.start, QUERY_EVENT.timezone)).toBe(15);
    });
  });

  describe(readLocalWeekday, () => {
    it("reads the weekday in the zone, Sunday 0", () => {
      expect(readLocalWeekday(QUERY_EVENT.start, QUERY_EVENT.timezone)).toBe(3);
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryMenu());

    expect(result.current).toStrictEqual({
      formatPeriodValue: expect.any(Function),
      listEventAttributes: expect.any(Function),
      readLocalHour: expect.any(Function),
      readLocalWeekday: expect.any(Function),
    });
  });
});
