import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../testing/calendar/calendar-event-query";
import { createEventGroupFields } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { useFilterSections } from "../../../use-filter-sections/use-filter-sections";
import { useGroupSections } from "../use-group-sections/use-group-sections";
import { useSortSections } from "../use-sort-sections/use-sort-sections";

import { useTagItems } from "./use-tag-items";

import type {
  CalendarEventRecord,
  EventFacet,
  EventFacetValue,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
const { buildSortSections } = renderHook(() => useSortSections()).result
  .current;

const { buildGroupSections } = renderHook(() => useGroupSections()).result
  .current;

const { buildFilterSections } = renderHook(() => useFilterSections()).result
  .current;

const value = (
  id: string,
  name: string,
  depth: number,
  path: string,
): EventFacetValue => ({ count: 1, depth, id, name, path });

const SIGN_FACET: EventFacet = {
  id: "root-sign",
  name: "Sign",
  values: [
    value("transit", "Transit", 1, "Transit"),
    value("full", "Full", 2, "Transit / Full"),
    value("zodiac", "Zodiac", 1, "Zodiac"),
    value("leo", "Leo", 2, "Zodiac / Leo"),
    value("element", "Element", 1, "Element"),
    value("fire", "Fire", 2, "Element / Fire"),
    value("modality", "Modality", 1, "Modality"),
    value("fixed", "Fixed", 2, "Modality / Fixed"),
    value("polarity", "Polarity", 1, "Polarity"),
    value("positive", "Positive", 2, "Polarity / Positive"),
  ],
};

const SIGN_EVENT: CalendarEventRecord = {
  ...QUERY_EVENT,
  tags: [
    ["full", "Full", 2, "Sign / Transit / Full"],
    ["leo", "Leo", 2, "Sign / Zodiac / Leo"],
    ["fire", "Fire", 2, "Sign / Element / Fire"],
    ["fixed", "Fixed", 2, "Sign / Modality / Fixed"],
    ["positive", "Positive", 2, "Sign / Polarity / Positive"],
  ].map(([id, name, depth, path]) => ({
    depth: Number(depth),
    id: String(id),
    name: String(name),
    path: String(path),
  })),
};

const { buildTagItems } = renderHook(() => useTagItems()).result.current;

describe(useTagItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagItems());

    expect(result.current).toStrictEqual({
      buildTagItems: expect.any(Function) as unknown,
    });
  });

  it("draws Element, Modality and Polarity inside Zodiac after its signs", () => {
    const items = buildTagItems(
      SIGN_EVENT,
      createEventGroupFields([SIGN_FACET]),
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
});
