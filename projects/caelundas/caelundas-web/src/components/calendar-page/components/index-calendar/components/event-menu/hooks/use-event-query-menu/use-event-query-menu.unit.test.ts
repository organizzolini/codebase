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

    it("uses API tag names while deriving lead symbols and depths generically from the tag tree", () => {
      const fields = createEventGroupFields([
        facet({
          id: "aspect",
          name: "Aspect",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "tag-major",
              name: "Major",
              names: ["Major"],
              path: "major",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "tag-conjunction",
              name: "Major Conjunction",
              names: ["Major", "Conjunction"],
              path: "major_conjunction",
            }),
          ],
        }),
        facet({
          id: "sign",
          name: "Sign",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "tag-zodiac",
              name: "Zodiac",
              names: ["Zodiac"],
              path: "zodiac",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "tag-aries",
              name: "Aries",
              names: ["Zodiac", "Aries"],
              path: "zodiac_aries",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "tag-element",
              name: "Element",
              names: ["Zodiac", "Element"],
              path: "zodiac_element",
            }),
            facetValue({
              count: 1,
              depth: 3,
              id: "tag-fire",
              name: "Fire",
              names: ["Zodiac", "Element", "Fire"],
              path: "zodiac_element_fire",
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
            names: ["Aspect", "Major", "Conjunction"],
            path: "aspect_major_conjunction",
          },
          {
            depth: 2,
            id: "tag-aries",
            name: "Aries",
            names: ["Sign", "Zodiac", "Aries"],
            path: "sign_zodiac_aries",
          },
          {
            depth: 3,
            id: "tag-fire",
            name: "Fire",
            names: ["Sign", "Zodiac", "Element", "Fire"],
            path: "sign_zodiac_element_fire",
          },
        ],
      };
      const listed = listEventTags(event, fields);
      const conjunction = listed.find((tag) => tag.id === "tag-conjunction");
      const element = listed.find((tag) => tag.id === "tag-element");

      expect(listed.map((tag) => tag.name)).toStrictEqual([
        "Aspect",
        "Major",
        "Major Conjunction",
        "Sign",
        "Zodiac",
        "Aries",
        "Element",
        "Fire",
      ]);
      expect(conjunction?.icon).toMatchObject({
        props: { label: "Major / Conjunction" },
      });
      expect(element?.value?.depth).toBe(2);
    });

    it("lists a tag under several parents once", () => {
      const { fields } = createQueryValue();
      const [body] = fields;
      const venus = facetValue({
        count: 1,
        depth: 1,
        id: "tag-venus",
        name: "Venus",
        names: ["Venus"],
        path: "venus",
      });

      if (body !== undefined) {
        body.values = [...body.values, venus, { ...venus }];
      }

      const tag = {
        depth: 1,
        id: "tag-venus",
        name: "Venus",
        names: ["Body", "Venus"],
        path: "body_venus",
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
      getTagDepth: expect.any(Function),
      listEventTags: expect.any(Function),
      readLocalHour: expect.any(Function),
      readLocalWeekday: expect.any(Function),
    });
  });
});
