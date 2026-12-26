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
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useEventQueryFilter } from "../use-event-query-filter/use-event-query-filter";
import { useEventQueryGroup } from "../use-event-query-group/use-event-query-group";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQuerySort } from "../use-event-query-sort/use-event-query-sort";

import { useEventQueryAttributes } from "./use-event-query-attributes";

import type {
  CalendarEventRecord,
  FacetFieldsFragment,
} from "../../../../../../../calendar-frame/events-api.types";

const { buildAttributeItems } = renderHook(() => useEventQueryAttributes())
  .result.current;
const { buildFilterSections } = renderHook(() => useEventQueryFilter()).result
  .current;
const { listEventAttributes } = renderHook(() => useEventQueryMenu()).result
  .current;

const { buildGroupSections } = renderHook(() => useEventQueryGroup()).result
  .current;
const { buildSortSections } = renderHook(() => useEventQuerySort()).result
  .current;

const SIGN_FACET: FacetFieldsFragment = facet({
  id: "sign",
  name: "Sign",
  values: [
    facetValue({ count: 1, id: "sign-aries", name: "Aries" }),
    facetValue({ count: 1, id: "sign-leo", name: "Leo" }),
  ],
});

const SIGN_EVENT: CalendarEventRecord = {
  ...QUERY_EVENT,
  attributes: ["sign-leo", "sign-aries"].map((id) => ({
    depth: 1,
    id,
    name: id,
    names: ["Sign", id],
    path: id,
  })),
};

describe(useEventQueryAttributes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryAttributes());

    expect(result.current).toStrictEqual({
      buildAttributeItems: expect.anything(),
    });
  });

  describe(buildAttributeItems, () => {
    it("indents each value one step under its field's row", () => {
      const items = buildAttributeItems(
        listEventAttributes(SIGN_EVENT, createEventGroupFields([SIGN_FACET])),
        {
          describe: (attribute) => ({
            checked: false,
            id: attribute.id,
            onSelect: vi.fn<() => void>(),
          }),
          isEnabled: (attribute) => attribute.value === undefined,
        },
      );

      expect(
        items.map((item) => [item.label, item.depth, item.disabled]),
      ).toStrictEqual([
        ["Sign", 0, false],
        ["Aries", 1, true],
        ["Leo", 1, true],
      ]);
    });

    it("keeps the same rows and ids in every submenu, only enabling them differently", () => {
      const query = createQueryValue({
        fields: createEventGroupFields([SIGN_FACET]),
      });
      const group = buildGroupSections(SIGN_EVENT, query).attributes;
      const sort = buildSortSections(SIGN_EVENT, query).attributes;
      const filter = buildFilterSections(SIGN_EVENT, query).attributes;
      const shape = (items: typeof group): unknown[] =>
        items.map((item) => [item.label, item.depth]);

      expect(shape(sort)).toStrictEqual(shape(group));
      expect(shape(filter)).toStrictEqual(shape(group));
      expect(group.every((item) => item.disabled === false)).toBe(true);
      expect(filter.every((item) => item.disabled === false)).toBe(true);
      expect(sort.map((item) => item.disabled)).toStrictEqual([
        false,
        true,
        true,
      ]);
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventQueryAttributes());

      expect(result.current).toStrictEqual({
        buildAttributeItems: expect.any(Function),
      });
    });
  });
});
