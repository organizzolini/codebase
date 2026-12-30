import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  attributeValue,
  valuedAttribute,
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
  ValuedAttribute,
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

const SIGN_ATTRIBUTE: ValuedAttribute = valuedAttribute({
  id: "sign",
  name: "Sign",
  values: [
    attributeValue({ count: 1, id: "sign-aries", name: "Aries" }),
    attributeValue({ count: 1, id: "sign-leo", name: "Leo" }),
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
        listEventAttributes(
          SIGN_EVENT,
          createEventGroupFields([SIGN_ATTRIBUTE]),
        ),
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

    it("keeps the same rows in Sort by and Filter by, and the fields alone in Group by", () => {
      const query = createQueryValue({
        fields: createEventGroupFields([SIGN_ATTRIBUTE]),
      });
      const group = buildGroupSections(SIGN_EVENT, query).attributes;
      const sort = buildSortSections(SIGN_EVENT, query).attributes;
      const filter = buildFilterSections(SIGN_EVENT, query).attributes;
      const shape = (items: typeof group): unknown[] =>
        items.map((item) => [item.label, item.depth]);

      // A grouping takes whole attributes, so Group by lists no value.
      expect(shape(group)).toStrictEqual([["Sign", 0]]);
      expect(shape(filter)).toStrictEqual(shape(sort));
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
