import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import {
  dateRule,
  filterRule,
} from "../../../../../../../../../testing/event-filters";

import { useEventQueryFilter } from "./use-event-query-filter";

import type { FilterRule } from "../../../../../../../calendar-frame/events-api.types";

const { buildFilterSections } = renderHook(() => useEventQueryFilter()).result
  .current;

const SUN_FILTER: FilterRule[] = [
  filterRule("body", "IS_ANY_OF", ["body-sun"]),
];

describe(useEventQueryFilter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryFilter());

    expect(result.current).toStrictEqual({
      buildFilterSections: expect.anything(),
      isAttributeFilterable: expect.anything(),
    });
  });

  describe(buildFilterSections, () => {
    it("offers every field and value, and the timings the filter fields hold", () => {
      const { attributes, timings } = buildFilterSections(
        QUERY_EVENT,
        createQueryValue(),
      );

      expect(
        attributes.map((item) => [item.label, item.disabled]),
      ).toStrictEqual([
        ["Body", false],
        ["Mars", false],
        ["Simple Aspect", false],
        ["Conjunct", false],
      ]);
      expect(timings.map((item) => [item.label, item.detail])).toStrictEqual([
        ["Start · Day", "2026-03-04"],
        ["End · Day", "2026-03-06"],
        ["Start · Weekday", "Wednesday"],
        ["Start · Hour", "15:00"],
        ["Duration", "2 days"],
      ]);
    });

    it("filters by any value of a field from the field's row", () => {
      const query = createQueryValue();
      const body = buildFilterSections(QUERY_EVENT, query).attributes.find(
        (item) => item.label === "Body",
      );

      body?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith([
        filterRule("body", "IS_ANY_OF", ["body"]),
      ]);
    });

    it("grays a field or value the Filter menu does not offer", () => {
      const query = createQueryValue();
      const [body] = query.fields;

      if (body !== undefined) {
        body.menus = { ...body.menus, isFilterable: false };
        body.values = body.values.map((value) => ({
          ...value,
          isFilterable: false,
        }));
      }

      const { attributes } = buildFilterSections(QUERY_EVENT, query);

      expect(
        attributes
          .filter((item) => item.disabled === true)
          .map((item) => item.label),
      ).toStrictEqual(["Body", "Mars"]);
    });

    it("adds a rule for a value on its field", () => {
      const query = createQueryValue();
      const mars = buildFilterSections(QUERY_EVENT, query).attributes.find(
        (item) => item.label === "Mars",
      );

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith([
        filterRule("body", "IS_ANY_OF", ["body-mars"]),
      ]);
    });

    it("merges a value into the field's rule rather than adding another", () => {
      const query = createQueryValue({ filter: SUN_FILTER });
      const mars = buildFilterSections(QUERY_EVENT, query).attributes.find(
        (item) => item.label === "Mars",
      );

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith([
        filterRule("body", "IS_ANY_OF", ["body-sun", "body-mars"]),
      ]);
    });

    it("ticks an attribute the rule holds and removes it, with the rule once empty", () => {
      const query = createQueryValue({
        filter: [filterRule("body", "IS_ANY_OF", ["body-mars"])],
      });
      const mars = buildFilterSections(QUERY_EVENT, query).attributes.find(
        (item) => item.label === "Mars",
      );

      expect(mars?.checked).toBe(true);

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith([]);
    });

    it("filters to the event's start day through the Date rule", () => {
      const query = createQueryValue();
      const [day] = buildFilterSections(QUERY_EVENT, query).timings;

      day?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith([
        dateRule("2026-03-04"),
      ]);
    });

    it("replaces a Date rule with the end day, and a weekday joins the filter", () => {
      const query = createQueryValue({ filter: [dateRule("2026-03-04")] });
      const { timings } = buildFilterSections(QUERY_EVENT, query);

      expect(timings[0]?.checked).toBe(true);

      timings[1]?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith([
        dateRule("2026-03-06"),
      ]);

      timings[2]?.onSelect();

      expect(query.onFilterChange).toHaveBeenLastCalledWith([
        dateRule("2026-03-04"),
        filterRule("weekday", "IS_ANY_OF", [3]),
      ]);
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventQueryFilter());

      expect(result.current).toStrictEqual({
        buildFilterSections: expect.any(Function),
        isAttributeFilterable: expect.any(Function),
      });
    });
  });
});
