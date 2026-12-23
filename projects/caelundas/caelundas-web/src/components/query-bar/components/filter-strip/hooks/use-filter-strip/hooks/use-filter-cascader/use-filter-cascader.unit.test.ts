import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import { useFilterCascader } from "./use-filter-cascader";
import { TAG_PARENT_VALUE } from "./use-filter-cascader.constants";

import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../use-filter-query/event-filters.types";

const { createEventFilterFields } = renderHook(() => useEventFilterFields())
  .result.current;

const FIELDS = createEventFilterFields([
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        names: ["Aspect"],
        path: "aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major Aspect",
        names: ["Aspect", "Major Aspect"],
        path: "aspect_major-aspect",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "ingress",
        name: "Ingress",
        names: ["Ingress"],
        path: "ingress",
      }),
    ],
  }),
]);
/** Venus under two parents, and a header the Filter menu leaves out. */
const SHARED_FIELDS = createEventFilterFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 3,
        depth: 1,
        id: "planet",
        isFilterable: false,
        name: "Planet",
        names: ["Planet"],
        path: "planet",
      }),
      facetValue({
        count: 2,
        depth: 2,
        id: "personal",
        name: "Personal",
        names: ["Planet", "Personal"],
        path: "planet_personal",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "venus",
        name: "Venus",
        names: ["Planet", "Personal", "Venus"],
        parents: ["Benefic"],
        path: "planet_personal_venus",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "benefic",
        name: "Benefic",
        names: ["Planet", "Benefic"],
        path: "planet_benefic",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "venus",
        name: "Venus",
        names: ["Planet", "Benefic", "Venus"],
        parents: ["Personal"],
        path: "planet_benefic_venus",
      }),
    ],
  }),
]);
const EMPTY: EventFilterQuery = {
  combinator: "or",
  id: "filter",
  rules: [],
  type: "group",
};
const TEXT_RULE = {
  id: "text-rule",
  operator: "contains",
  path: ["text"],
  type: "rule" as const,
  value: "ingress",
};

const { createFilterItems, isValue, toFilterQuery, toFilterValue } = renderHook(
  () => useFilterCascader(),
).result.current;

describe(useFilterCascader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterCascader());

    expect(result.current).toStrictEqual({
      createFilterItems: expect.any(Function),
      isValue: expect.any(Function),
      toFilterQuery: expect.any(Function),
      toFilterValue: expect.any(Function),
      toPickedValues: expect.any(Function),
    });
  });

  describe(isValue, () => {
    it("takes filterable tag roots and values as picks, but not the Tag header", () => {
      const [tag] = createFilterItems(FIELDS);
      const type = tag?.children?.[0];

      expect(type === undefined ? false : isValue(type)).toBe(true);
      expect(tag === undefined ? true : isValue(tag)).toBe(false);
      expect(isValue({ label: "Aspect", value: "tag:type|aspect" })).toBe(true);
    });
  });

  describe("a tag under several parents", () => {
    const rows = (): string[] => {
      const body = createFilterItems(SHARED_FIELDS)[0]?.children?.[0];
      const values: string[] = [];
      const pending = [...(body?.children ?? [])];

      for (
        let node = pending.shift();
        node !== undefined;
        node = pending.shift()
      ) {
        values.push(node.value);
        pending.unshift(...(node.children ?? []));
      }

      return values;
    };

    it("is a row under each parent, each with a value of its own and the other parents in its description", () => {
      const body = createFilterItems(SHARED_FIELDS)[0]?.children?.[0];
      const benefic = body?.children?.[0]?.children?.[1];

      expect(rows().filter((value) => value.includes("venus"))).toStrictEqual([
        "tag:body|venus@@planet_personal_venus",
        "tag:body|venus@@planet_benefic_venus",
      ]);
      expect(benefic?.label).toBe("Benefic");
      expect(benefic?.children?.[0]?.description).toContain("also Personal");
    });

    it("gives a tag under one parent a value with its path too", () => {
      expect(rows()).toContain("tag:body|benefic@@planet_benefic");
      expect(new Set(rows()).size).toBe(rows().length);
    });

    it("ticks every row of a picked tag, and keeps one rule value for it", () => {
      const query: EventFilterQuery = {
        ...EMPTY,
        rules: [
          {
            id: "body-rule",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["venus", "gone"],
          },
        ],
      };

      expect(toFilterValue(SHARED_FIELDS, query)).toStrictEqual([
        "tag:body|venus@@planet_personal_venus",
        "tag:body|venus@@planet_benefic_venus",
        "tag:body|gone",
      ]);
    });

    it("lists a header the menu leaves out as a folder that cannot be ticked", () => {
      const planet =
        createFilterItems(SHARED_FIELDS)[0]?.children?.[0]?.children?.[0];

      expect(planet === undefined ? true : isValue(planet)).toBe(false);
    });
  });

  describe(createFilterItems, () => {
    it("lists the attributes that pick among values, with tags nested beneath their root", () => {
      const items = createFilterItems(FIELDS);
      const labels = items.map((item) => item.label);
      const tag = items[0];
      const type = tag?.children?.find((item) => item.label === "Type");

      expect(tag?.label).toBe("Tag");
      expect(tag?.value).toBe(TAG_PARENT_VALUE);
      expect(tag?.children?.map((child) => child.label)).toStrictEqual([
        "Type",
      ]);
      expect(labels).not.toContain("Type");
      expect(labels).toContain("Weekday");
      expect(labels).toContain("Text");
      expect(labels).not.toContain("Date");
      expect(type?.children?.map((child) => child.label)).toStrictEqual([
        "Aspect",
        "Ingress",
      ]);
      expect(type?.children?.[0]?.children?.[0]?.label).toBe("Major Aspect");
    });

    it("keeps one attribute's values apart from another's by naming their field", () => {
      const items = createFilterItems(FIELDS);
      const values = items.flatMap((item) =>
        (item.children ?? []).flatMap((child) =>
          child.value.startsWith("field|") ? (child.children ?? []) : [child],
        ),
      );

      expect(new Set(values.map((value) => value.value)).size).toBe(
        values.length,
      );
    });
  });

  describe("fields that describe themselves", () => {
    const DESCRIBED: EventFilterField[] = [
      {
        defaultOperator: "is_any_of",
        description: "The weekday",
        icon: "W",
        id: "weekday",
        label: "Weekday",
        options: [
          {
            data: { folder: true },
            description: "Monday to Sunday",
            icon: "M",
            keywords: ["week"],
            label: "Monday",
            value: "1",
          },
        ],
        type: "multiselect",
      },
      {
        id: "tag:sign",
        label: "Sign",
        options: [
          { data: { depth: 0 }, label: "Zodiac", value: "zodiac" },
          { data: { depth: 1 }, label: "Aries", value: "aries" },
          { data: { depth: 1 }, label: "Element", value: "element" },
        ],
        type: "multiselect",
      },
    ];

    it("carries a field's and an option's description, icon and keywords onto their nodes", () => {
      const weekday = createFilterItems(DESCRIBED).find(
        (item) => item.label === "Weekday",
      );
      const monday = weekday?.children?.[0];

      expect(weekday?.description).toBe("The weekday");
      expect(weekday?.icon).toBe("W");
      expect(monday).toMatchObject({
        data: { folder: true },
        description: "Monday to Sunday",
        icon: "M",
        keywords: ["week"],
      });
    });

    it("nests tag options generically from their data depths, including disambiguated names", () => {
      const signFields = createEventFilterFields([
        facet({
          id: "sign",
          name: "Sign",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "sign_transit",
              name: "Transit",
              names: ["Transit"],
              path: "transit",
            }),
            facetValue({
              count: 2,
              depth: 1,
              id: "sign_zodiac",
              name: "Zodiac",
              names: ["Zodiac"],
              path: "zodiac",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "sign_zodiac_aries",
              name: "Aries",
              names: ["Zodiac", "Aries"],
              path: "zodiac_aries",
            }),
            facetValue({
              count: 2,
              depth: 2,
              id: "sign_zodiac_polarity",
              name: "Zodiac Polarity",
              names: ["Zodiac", "Polarity"],
              path: "zodiac_polarity",
            }),
          ],
        }),
      ]);
      const sign = createFilterItems(signFields)[0]?.children?.[0];
      const zodiac = sign?.children?.find((child) => child.label === "Zodiac");

      expect(sign?.children?.map((child) => child.label)).toStrictEqual([
        "Transit",
        "Zodiac",
      ]);
      expect(zodiac?.children?.map((child) => child.label)).toStrictEqual([
        "Aries",
        "Zodiac Polarity",
      ]);
    });

    it("nests depth-1 options under their parent and writes a rule with no default operator as blank", () => {
      const sign = createFilterItems(DESCRIBED)[0]?.children?.[0];
      const zodiac = sign?.children?.find((child) => child.label === "Zodiac");

      expect(zodiac?.children?.map((child) => child.label)).toStrictEqual([
        "Aries",
        "Element",
      ]);
      expect(
        toFilterQuery(["tag:sign|aries"], DESCRIBED, EMPTY).rules[0],
      ).toMatchObject({
        operator: "",
        path: ["tag:sign"],
      });
    });
  });

  describe(toFilterValue, () => {
    it("ticks the values of a rule picking among a field's values, and nothing else", () => {
      const value = toFilterValue(FIELDS, {
        ...EMPTY,
        rules: [
          {
            id: "type-rule",
            operator: "is_any_of",
            path: ["tag:type"],
            type: "rule",
            value: ["aspect", "major"],
          },
          TEXT_RULE,
        ],
      });

      expect(value).toStrictEqual([
        "tag:type|aspect@@aspect",
        "tag:type|major@@aspect_major-aspect",
        "add|text",
      ]);
    });

    it("ticks nothing for a rule with the other operator or no list", () => {
      expect(
        toFilterValue(FIELDS, {
          ...EMPTY,
          rules: [
            {
              id: "not",
              operator: "is_none_of",
              path: ["tag:type"],
              type: "rule",
              value: ["aspect"],
            },
            {
              id: "bare",
              operator: "is_any_of",
              path: ["tag:type"],
              type: "rule",
              value: "aspect",
            },
          ],
        }),
      ).toStrictEqual([]);
    });
  });

  describe(toFilterQuery, () => {
    it("writes one rule per attribute with values ticked, all of which must hold", () => {
      const query = toFilterQuery(
        ["tag:type|aspect", "tag:type|major", "weekday|1"],
        FIELDS,
        EMPTY,
      );

      expect(query.combinator).toBe("and");
      expect(query.rules).toHaveLength(2);
      expect(query.rules[0]).toMatchObject({
        path: ["tag:type"],
        value: ["aspect", "major"],
      });
      expect(query.rules[1]).toMatchObject({ path: ["weekday"], value: ["1"] });
    });

    it("keeps the rules the list does not edit, and replaces the ones it does", () => {
      const query = toFilterQuery(["tag:type|ingress", "add|text"], FIELDS, {
        ...EMPTY,
        rules: [
          {
            id: "old",
            operator: "is_any_of",
            path: ["tag:type"],
            type: "rule",
            value: ["aspect"],
          },
          TEXT_RULE,
        ],
      });

      expect(query.rules).toHaveLength(2);
      expect(query.rules[0]).toMatchObject({ id: "text-rule" });
      expect(query.rules[1]).toMatchObject({ value: ["ingress"] });
    });

    it("drops an attribute's rule once none of its values is ticked", () => {
      const query = toFilterQuery([], FIELDS, {
        ...EMPTY,
        rules: [
          {
            id: "old",
            operator: "is_any_of",
            path: ["tag:type"],
            type: "rule",
            value: ["aspect"],
          },
        ],
      });

      expect(query.rules).toStrictEqual([]);
    });
  });

  describe("the fields with no set of values", () => {
    const addRows = (): string[] =>
      createFilterItems(FIELDS)
        .map((node) => node.value)
        .filter((value) => value.startsWith("add|"));

    it("offers Hour, Duration and Text as rows to add, not the date range or weekday", () => {
      expect(addRows()).toStrictEqual([
        "add|hour",
        "add|duration-minutes",
        "add|text",
      ]);
      expect(isValue({ label: "Hour", value: "add|hour" })).toBe(true);
    });

    it("starts a draft rule with its default operator and no value when one is ticked", () => {
      const query = toFilterQuery(["add|hour"], FIELDS, EMPTY);

      expect(query.rules).toStrictEqual([
        {
          id: "hour-added",
          operator: expect.any(String),
          path: ["hour"],
          type: "rule",
          value: null,
        },
      ]);
    });

    it("keeps a field's own rule and ticks its row, and drops the rule once cleared", () => {
      const rule = {
        id: "hour-rule",
        operator: "eq",
        path: ["hour"],
        type: "rule" as const,
        value: 9,
      };
      const query = { ...EMPTY, rules: [rule] };

      expect(toFilterValue(FIELDS, query)).toStrictEqual(["add|hour"]);
      expect(toFilterQuery(["add|hour"], FIELDS, query).rules).toStrictEqual([
        rule,
      ]);
      expect(toFilterQuery([], FIELDS, query).rules).toStrictEqual([]);
    });
  });
});
