import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../testing/calendar/calendar-event-query";
import { createEventGroupFields } from "../../../../../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventQueryMenu } from "./use-event-query-menu";

const { formatPeriodValue, listEventTags, readLocalHour, readLocalWeekday } =
  renderHook(() => useEventQueryMenu()).result.current;

describe(useEventQueryMenu, () => {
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

    it("keeps canonical names, lead symbols, and zodiac nesting while carrying disambiguated API labels on values", () => {
      const fields = createEventGroupFields([
        facet({
          id: "root-aspect",
          name: "Aspect",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "tag-major",
              name: "Major",
              path: "Major",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "tag-conjunction",
              label: "Major Conjunction",
              name: "Conjunction",
              path: "Major / Conjunction",
            }),
          ],
        }),
        facet({
          id: "root-sign",
          name: "Sign",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "tag-zodiac",
              name: "Zodiac",
              path: "Zodiac",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "tag-aries",
              name: "Aries",
              path: "Zodiac / Aries",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "tag-element",
              label: "Sign Element",
              name: "Element",
              path: "Element",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "tag-fire",
              name: "Fire",
              path: "Element / Fire",
            }),
          ],
        }),
      ]);
      const event = {
        ...QUERY_EVENT,
        tags: [
          {
            depth: 2,
            id: "tag-conjunction",
            name: "Conjunction",
            path: "Aspect / Major / Conjunction",
          },
          {
            depth: 2,
            id: "tag-aries",
            name: "Aries",
            path: "Sign / Zodiac / Aries",
          },
          {
            depth: 2,
            id: "tag-fire",
            name: "Fire",
            path: "Sign / Element / Fire",
          },
        ],
      };
      const listed = listEventTags(event, fields);
      const conjunction = listed.find((tag) => tag.id === "tag-conjunction");
      const element = listed.find((tag) => tag.id === "tag-element");

      expect(listed.map((tag) => tag.name)).toStrictEqual([
        "Aspect",
        "Major",
        "Conjunction",
        "Sign",
        "Zodiac",
        "Aries",
        "Element",
        "Fire",
      ]);
      expect(conjunction?.value?.label).toBe("Major Conjunction");
      expect(element?.value?.label).toBe("Sign Element");
      expect(conjunction?.icon).toMatchObject({
        props: { label: "Conjunction" },
      });
      expect(element?.depth).toBe(2);
    });

    it("lists a tag under several parents once", () => {
      const { fields } = createQueryValue();
      const [body] = fields;
      const venus = facetValue({
        count: 1,
        depth: 1,
        id: "tag-venus",
        name: "Venus",
        path: "Venus",
      });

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

  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryMenu());

    expect(result.current).toStrictEqual({
      formatPeriodValue: expect.any(Function),
      getTagDepth: expect.any(Function),
      listEventTags: expect.any(Function),
      nestZodiacDimensions: expect.any(Function),
      readLocalHour: expect.any(Function),
      readLocalWeekday: expect.any(Function),
    });
  });
});
