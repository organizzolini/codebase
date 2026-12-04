import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../testing/calendar/calendar-event-query";

import { useQueryMenu } from "./use-query-menu";

const { formatPeriodValue, listEventTags, readLocalHour, readLocalWeekday } =
  renderHook(() => useQueryMenu()).result.current;

describe(useQueryMenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenu());

    expect(result.current).toStrictEqual({
      formatPeriodValue: expect.any(Function) as unknown,
      getTagDepth: expect.any(Function) as unknown,
      listEventTags: expect.any(Function) as unknown,
      nestZodiacDimensions: expect.any(Function) as unknown,
      readLocalHour: expect.any(Function) as unknown,
      readLocalWeekday: expect.any(Function) as unknown,
    });
  });

  describe(listEventTags, () => {
    it("lists each root first, then its tags and those above them in tree order", () => {
      const { fields } = createQueryValue();

      expect(
        listEventTags(QUERY_EVENT, fields).map((tag) => tag.name),
      ).toStrictEqual([
        "Body",
        "Mars",
        "Aspect",
        "Simple",
        "Major",
        "Conjunct",
      ]);
    });

    it("lists a tag under several parents once", () => {
      const { fields } = createQueryValue();
      const [body] = fields;
      const venus = {
        count: 1,
        depth: 1,
        id: "tag-venus",
        name: "Venus",
        path: "Venus",
      };

      if (body !== undefined) {
        body.values = [...body.values, venus, { ...venus }];
      }

      const tag = {
        depth: 1,
        id: "tag-venus",
        name: "Venus",
        path: "Body / Venus",
      };
      const event = { ...QUERY_EVENT, tags: [tag, { ...tag }] };

      expect(
        listEventTags(event, fields).map((listed) => listed.name),
      ).toStrictEqual(["Body", "Venus"]);
    });

    it("marks the tags that have tags beneath them", () => {
      const { fields } = createQueryValue();
      const branches = listEventTags(QUERY_EVENT, fields)
        .filter((tag) => tag.branch)
        .map((tag) => tag.name);

      expect(branches).toStrictEqual(["Body", "Aspect", "Simple", "Major"]);
    });
  });

  describe(formatPeriodValue, () => {
    it.each([
      ["year", "2026"],
      ["quarter", "Q1 2026"],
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
});
