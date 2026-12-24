import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";

import { useEventQueryFilter } from "./use-event-query-filter";

import type {
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";

const { buildFilterSections } = renderHook(() => useEventQueryFilter()).result
  .current;

const MARS_FILTER: EventFilterQuery = {
  combinator: "and",
  id: "filter",
  rules: [
    {
      id: "rule-body",
      operator: "is_any_of",
      path: ["tag:body"],
      type: "rule",
      value: ["body_sun"],
    },
  ],
  type: "group",
};

describe(useEventQueryFilter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryFilter());

    expect(result.current).toStrictEqual({
      buildFilterSections: expect.anything(),
      isTagFilterable: expect.anything(),
    });
  });

  describe(buildFilterSections, () => {
    it("offers every field and value, and the timings the filter fields hold", () => {
      const { tags, timings } = buildFilterSections(
        QUERY_EVENT,
        createQueryValue(),
      );

      expect(tags.map((item) => [item.label, item.disabled])).toStrictEqual([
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
      const body = buildFilterSections(QUERY_EVENT, query).tags.find(
        (item) => item.label === "Body",
      );

      body?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        ...query.filter,
        rules: [
          {
            id: "menu-tag:body",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body"],
          },
        ],
      });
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

      const { tags } = buildFilterSections(QUERY_EVENT, query);

      expect(
        tags.filter((item) => item.disabled === true).map((item) => item.label),
      ).toStrictEqual(["Body", "Mars"]);
    });

    it("adds a rule for a value on its field", () => {
      const query = createQueryValue();
      const mars = buildFilterSections(QUERY_EVENT, query).tags.find(
        (item) => item.label === "Mars",
      );

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        ...query.filter,
        rules: [
          {
            id: "menu-tag:body",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_mars"],
          },
        ],
      });
    });

    it("merges a value into the field's rule rather than adding another", () => {
      const query = createQueryValue({ filter: MARS_FILTER });
      const mars = buildFilterSections(QUERY_EVENT, query).tags.find(
        (item) => item.label === "Mars",
      );

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        ...MARS_FILTER,
        rules: [
          {
            id: "rule-body",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_sun", "body_mars"],
          },
        ],
      });
    });

    it("narrows an OR of filters by wrapping it in an AND with the new rule", () => {
      const either: EventFilterQuery = {
        ...MARS_FILTER,
        combinator: "or",
        rules: [
          ...MARS_FILTER.rules,
          { ...MARS_FILTER.rules[0], id: "rule-other" } as EventFilterRule,
        ],
      };
      const query = createQueryValue({ filter: either });
      const mars = buildFilterSections(QUERY_EVENT, query).tags.find(
        (item) => item.label === "Mars",
      );

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        combinator: "and",
        id: "filter-menu",
        rules: [
          either,
          {
            id: "menu-tag:body",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_mars"],
          },
        ],
        type: "group",
      });
    });

    it("ticks a tag the rule holds and removes it, with the rule once empty", () => {
      const query = createQueryValue({
        filter: {
          ...MARS_FILTER,
          rules: [{ ...MARS_FILTER.rules[0], value: ["body_mars"] }],
        } as EventFilterQuery,
      });
      const mars = buildFilterSections(QUERY_EVENT, query).tags.find(
        (item) => item.label === "Mars",
      );

      expect(mars?.checked).toBe(true);

      mars?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        ...query.filter,
        rules: [],
      });
    });

    it("filters to the event's start day through the Date rule", () => {
      const query = createQueryValue();
      const [day] = buildFilterSections(QUERY_EVENT, query).timings;

      day?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        ...query.filter,
        rules: [
          {
            id: "menu-date",
            operator: "between",
            path: ["date"],
            type: "rule",
            value: ["2026-03-04", "2026-03-04"],
          },
        ],
      });
    });

    it("replaces a Date rule with the end day, and a weekday joins its rule", () => {
      const dateRule: EventFilterRule = {
        id: "rule-date",
        operator: "between",
        path: ["date"],
        type: "rule",
        value: ["2026-03-04", "2026-03-04"],
      };
      const query = createQueryValue({
        filter: { ...MARS_FILTER, rules: [dateRule] },
      });
      const { timings } = buildFilterSections(QUERY_EVENT, query);

      expect(timings[0]?.checked).toBe(true);

      timings[1]?.onSelect();

      expect(query.onFilterChange).toHaveBeenCalledWith({
        ...MARS_FILTER,
        rules: [{ ...dateRule, value: ["2026-03-06", "2026-03-06"] }],
      });

      timings[2]?.onSelect();

      expect(query.onFilterChange).toHaveBeenLastCalledWith({
        ...MARS_FILTER,
        rules: [
          dateRule,
          {
            id: "menu-weekday",
            operator: "is_any_of",
            path: ["weekday"],
            type: "rule",
            value: ["3"],
          },
        ],
      });
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventQueryFilter());

      expect(result.current).toStrictEqual({
        buildFilterSections: expect.any(Function),
        isTagFilterable: expect.any(Function),
      });
    });
  });
});
