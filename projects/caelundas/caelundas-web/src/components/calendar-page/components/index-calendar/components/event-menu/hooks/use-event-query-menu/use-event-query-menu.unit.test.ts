import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { OPEN_END } from "../../../../../../../calendar-frame/events-api.constants";
import { createEventGroupFields } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventQueryMenu } from "./use-event-query-menu";

const { formatPeriodValue, listEventTags, readLocalHour, readLocalWeekday } =
  renderHook(() => useEventQueryMenu()).result.current;

describe(useEventQueryMenu, () => {
  describe(listEventTags, () => {
    it("lists each field the event carries, followed by its carried values", () => {
      const { fields } = createQueryValue();

      expect(
        listEventTags(QUERY_EVENT, fields).map((tag) => [tag.id, tag.name]),
      ).toStrictEqual([
        ["tag:body", "Body"],
        ["body_mars", "Mars"],
        ["tag:simple-aspect", "Simple Aspect"],
        ["simple-aspect_conjunct", "Conjunct"],
      ]);
    });

    it("lists values in rank order, whatever order the event names them in, and skips fields it carries nothing of", () => {
      const fields = createEventGroupFields([
        facet({
          id: "element",
          name: "Element",
          values: [facetValue({ count: 1, id: "element_fire", name: "Fire" })],
        }),
        facet({
          id: "body",
          name: "Body",
          values: [
            facetValue({ count: 1, id: "body_sun", name: "Sun" }),
            facetValue({ count: 1, id: "body_mars", name: "Mars" }),
          ],
        }),
      ]);
      const tag = (id: string): (typeof QUERY_EVENT.tags)[number] => ({
        depth: 1,
        id,
        name: id,
        names: [id],
        path: id,
      });
      const event = {
        ...QUERY_EVENT,
        tags: [tag("body_mars"), tag("body_sun"), tag("body_sun")],
      };

      expect(
        listEventTags(event, fields).map((listed) => listed.name),
      ).toStrictEqual(["Body", "Sun", "Mars"]);
    });

    it("leads each value with its symbol, told apart by its field", () => {
      const { fields } = createQueryValue();
      const mars = listEventTags(QUERY_EVENT, fields).find(
        (tag) => tag.id === "body_mars",
      );

      expect(mars?.icon).toMatchObject({
        props: { id: "body_mars", label: "Body / Mars" },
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
      listEventTags: expect.any(Function),
      readLocalHour: expect.any(Function),
      readLocalWeekday: expect.any(Function),
    });
  });
});
