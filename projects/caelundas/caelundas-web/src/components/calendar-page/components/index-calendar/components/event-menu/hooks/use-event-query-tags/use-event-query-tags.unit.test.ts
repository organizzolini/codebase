import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { createEventGroupFields } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useEventQueryFilter } from "../use-event-query-filter/use-event-query-filter";
import { useEventQueryGroup } from "../use-event-query-group/use-event-query-group";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQuerySort } from "../use-event-query-sort/use-event-query-sort";

import { useEventQueryTags } from "./use-event-query-tags";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

const { buildTagItems } = renderHook(() => useEventQueryTags()).result.current;
const { buildFilterSections } = renderHook(() => useEventQueryFilter()).result
  .current;
const { listEventTags } = renderHook(() => useEventQueryMenu()).result.current;

const { buildGroupSections } = renderHook(() => useEventQueryGroup()).result
  .current;
const { buildSortSections } = renderHook(() => useEventQuerySort()).result
  .current;

const value = (
  id: string,
  name: string,
  depth: number,
  path: string,
): FacetValueFieldsFragment => facetValue({ count: 1, depth, id, name, path });

const SIGN_FACET: FacetFieldsFragment = facet({
  id: "root-sign",
  name: "Sign",
  values: [
    value("transit", "Transit", 1, "Transit"),
    value("full", "Full", 2, "Transit / Full"),
    value("zodiac", "Zodiac", 1, "Zodiac"),
    value("leo", "Leo", 2, "Zodiac / Leo"),
    value("element", "Element", 2, "Zodiac / Element"),
    value("fire", "Fire", 3, "Zodiac / Element / Fire"),
    value("modality", "Modality", 2, "Zodiac / Modality"),
    value("fixed", "Fixed", 3, "Zodiac / Modality / Fixed"),
    value("polarity", "Polarity", 2, "Zodiac / Polarity"),
    value("positive", "Positive", 3, "Zodiac / Polarity / Positive"),
  ],
});

const SIGN_EVENT: CalendarEventRecord = {
  ...QUERY_EVENT,
  tags: [
    ["full", "Full", 2, "Sign / Transit / Full"],
    ["leo", "Leo", 2, "Sign / Zodiac / Leo"],
    ["fire", "Fire", 3, "Sign / Zodiac / Element / Fire"],
    ["fixed", "Fixed", 3, "Sign / Zodiac / Modality / Fixed"],
    ["positive", "Positive", 3, "Sign / Zodiac / Polarity / Positive"],
  ].map(([id, name, depth, path]) => ({
    depth: Number(depth),
    id: String(id),
    name: String(name),
    path: String(path),
  })),
};

describe(useEventQueryTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryTags());

    expect(result.current).toStrictEqual({
      buildTagItems: expect.anything(),
    });
  });

  describe(buildTagItems, () => {
    it("draws Element, Modality and Polarity inside Zodiac after its signs", () => {
      const items = buildTagItems(
        listEventTags(SIGN_EVENT, createEventGroupFields([SIGN_FACET])),
        {
          describe: (tag) => ({
            checked: false,
            id: tag.id,
            onSelect: vi.fn<() => void>(),
          }),
          isEnabled: () => true,
        },
      );

      expect(items.map((item) => [item.label, item.depth])).toStrictEqual([
        ["Sign", 0],
        ["Transit", 1],
        ["Full", 2],
        ["Zodiac", 1],
        ["Leo", 2],
        ["Element", 2],
        ["Fire", 3],
        ["Modality", 2],
        ["Fixed", 3],
        ["Polarity", 2],
        ["Positive", 3],
      ]);
    });

    it("keeps the same rows and ids in every submenu, only enabling them differently", () => {
      const query = createQueryValue({
        fields: createEventGroupFields([SIGN_FACET]),
      });
      const group = buildGroupSections(SIGN_EVENT, query).tags;
      const sort = buildSortSections(SIGN_EVENT, query).tags;
      const filter = buildFilterSections(SIGN_EVENT, query).tags;
      const shape = (items: typeof group): unknown[] =>
        items.map((item) => [item.label, item.depth]);

      expect(shape(sort)).toStrictEqual(shape(group));
      expect(shape(filter)).toStrictEqual(shape(group));
      expect(group.every((item) => item.disabled === false)).toBe(true);
      expect(filter[0]?.disabled).toBe(true);
      expect(filter.find((item) => item.label === "Leo")?.disabled).toBe(false);
      expect(sort.find((item) => item.label === "Leo")?.disabled).toBe(true);
    });

    it("draws disambiguated API tag names on menu items while keeping root names unchanged", () => {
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
              name: "Major Conjunction",
              path: "Major / Conjunction",
            }),
          ],
        }),
      ]);
      const event: CalendarEventRecord = {
        ...QUERY_EVENT,
        tags: [
          {
            depth: 2,
            id: "tag-conjunction",
            name: "Conjunction",
            path: "Aspect / Major / Conjunction",
          },
        ],
      };
      const items = buildTagItems(listEventTags(event, fields), {
        describe: (tag) => ({
          checked: false,
          id: tag.id,
          onSelect: vi.fn<() => void>(),
        }),
        isEnabled: () => true,
      });

      expect(items.map((item) => item.label)).toStrictEqual([
        "Aspect",
        "Major",
        "Major Conjunction",
      ]);
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventQueryTags());

      expect(result.current).toStrictEqual({
        buildTagItems: expect.any(Function),
      });
    });
  });
});
