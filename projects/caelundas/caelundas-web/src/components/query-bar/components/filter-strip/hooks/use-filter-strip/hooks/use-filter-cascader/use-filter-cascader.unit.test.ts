import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import { useFilterCascader } from "./use-filter-cascader";

import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../use-filter-query/event-filters.types";

const { createEventFilterFields } = renderHook(() => useEventFilterFields())
  .result.current;

const FIELDS = createEventFilterFields([
  facet({
    id: "body",
    name: "Body",
    section: "Celestial",
    values: [
      facetValue({
        count: 2,
        id: "body_sun",
        name: "Sun",
        section: "Luminaries",
      }),
      facetValue({
        count: 1,
        id: "body_mars",
        name: "Mars",
        section: "Planets",
      }),
      facetValue({
        count: 1,
        id: "body_venus",
        name: "Venus",
        section: "Planets",
      }),
    ],
  }),
]);
/** A field and a value that the Filter menu leaves out. */
const HIDDEN_FIELDS = createEventFilterFields([
  facet({
    id: "body",
    isFilterable: false,
    name: "Body",
    values: [
      facetValue({ count: 1, id: "body_mars", name: "Mars" }),
      facetValue({
        count: 1,
        id: "body_venus",
        isFilterable: false,
        name: "Venus",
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

const {
  canPick,
  createFilterItems,
  settleValues,
  toFilterQuery,
  toFilterValue,
} = renderHook(() => useFilterCascader()).result.current;

/**
 * A filter whose one rule picks some body values.
 */
function bodyRule(value: string[]): EventFilterQuery {
  return {
    ...EMPTY,
    rules: [
      {
        id: "body-rule",
        operator: "is_any_of",
        path: ["tag:body"],
        type: "rule",
        value,
      },
    ],
  };
}

/**
 * The rule values a filter's ticks write, per field.
 */
function writeValues(
  ticked: string[],
  query: EventFilterQuery = EMPTY,
): unknown[] {
  return toFilterQuery(ticked, FIELDS, query).rules.map((rule) =>
    rule.type === "rule" ? rule.value : rule,
  );
}

describe(useFilterCascader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterCascader());

    expect(result.current).toStrictEqual({
      canPick: expect.any(Function),
      createFilterItems: expect.any(Function),
      settleValues: expect.any(Function),
      toFilterQuery: expect.any(Function),
      toFilterValue: expect.any(Function),
      toPickedValues: expect.any(Function),
    });
  });

  describe(canPick, () => {
    it("takes a filterable field and its values as picks, but no heading or section", () => {
      const [heading] = createFilterItems(FIELDS);
      const body = heading?.children?.[0];
      const section = body?.children?.[0];

      expect(heading?.value).toBe("heading:Celestial");
      expect(section?.value).toBe("section:tag:body:Luminaries");
      expect(heading === undefined ? true : canPick(heading)).toBe(false);
      expect(section === undefined ? true : canPick(section)).toBe(false);
      expect(body === undefined ? false : canPick(body)).toBe(true);
      expect(canPick({ label: "Mars", value: "tag:body|body_mars" })).toBe(
        true,
      );
    });

    it("cannot tick a field the menu leaves out, though its values can be", () => {
      const [body] = createFilterItems(HIDDEN_FIELDS);

      expect(body === undefined ? true : canPick(body)).toBe(false);
      expect(body?.children?.map((child) => child.value)).toStrictEqual([
        "tag:body|body_mars",
      ]);
    });
  });

  describe(createFilterItems, () => {
    it("lists fields under headings, values under sections, then the other attributes", () => {
      const items = createFilterItems(FIELDS);
      const labels = items.map((item) => item.label);
      const body = items[0]?.children?.[0];

      expect(labels[0]).toBe("Celestial");
      expect(labels).toContain("Weekday");
      expect(labels).toContain("Text");
      expect(labels).not.toContain("Body");
      expect(labels).not.toContain("Date");
      expect(body?.value).toBe("tag:body|body");
      expect(body?.children?.map((child) => child.label)).toStrictEqual([
        "Luminaries",
        "Planets",
      ]);
      expect(
        body?.children?.[1]?.children?.map((child) => child.value),
      ).toStrictEqual(["tag:body|body_mars", "tag:body|body_venus"]);
    });
  });

  describe("settling picks", () => {
    it("leaves another attribute's picks as they are", () => {
      const weekday = createEventFilterFields([]).find(
        (field) => field.id === "weekday",
      );

      expect(
        weekday === undefined ? [] : settleValues(["1", "2"], [], weekday),
      ).toStrictEqual(["1", "2"]);
    });

    it("writes a ticked field as its one key", () => {
      expect(writeValues(["tag:body|body"])).toStrictEqual([["body"]]);
    });

    it("writes only the values ticked", () => {
      expect(writeValues(["tag:body|body_mars"])).toStrictEqual([
        ["body_mars"],
      ]);
    });

    it("collapses every value ticked into the field's key", () => {
      expect(
        writeValues([
          "tag:body|body_sun",
          "tag:body|body_mars",
          "tag:body|body_venus",
        ]),
      ).toStrictEqual([["body"]]);
    });

    it("narrows a whole field to a value ticked beneath it", () => {
      expect(
        writeValues(
          ["tag:body|body", "tag:body|body_mars"],
          bodyRule(["body"]),
        ),
      ).toStrictEqual([["body_mars"]]);
    });

    it("leaves the other values when one is turned off", () => {
      expect(
        writeValues(
          ["tag:body|body_mars"],
          bodyRule(["body_sun", "body_mars"]),
        ),
      ).toStrictEqual([["body_mars"]]);
    });

    it("takes the whole field when its box is ticked beside some values", () => {
      expect(
        writeValues(
          ["tag:body|body_mars", "tag:body|body"],
          bodyRule(["body_mars"]),
        ),
      ).toStrictEqual([["body"]]);
    });

    it("never writes a heading or section", () => {
      expect(
        writeValues([
          "heading:Celestial",
          "section:tag:body:Planets",
          "tag:body|body_mars",
        ]),
      ).toStrictEqual([["body_mars"]]);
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
          { label: "Aries", value: "sign_aries" },
          { label: "Cancer", value: "sign_cancer" },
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

    it("writes a rule with no default operator as blank", () => {
      expect(
        toFilterQuery(["tag:sign|sign_aries"], DESCRIBED, EMPTY).rules[0],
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
            id: "body-rule",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_sun", "body_mars"],
          },
          TEXT_RULE,
        ],
      });

      expect(value).toStrictEqual([
        "tag:body|body_sun",
        "tag:body|body_mars",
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
              path: ["tag:body"],
              type: "rule",
              value: ["body_sun"],
            },
            {
              id: "bare",
              operator: "is_any_of",
              path: ["tag:body"],
              type: "rule",
              value: "body_sun",
            },
          ],
        }),
      ).toStrictEqual([]);
    });
  });

  describe(toFilterQuery, () => {
    it("writes one rule per attribute with values ticked, all of which must hold", () => {
      const query = toFilterQuery(
        ["tag:body|body_sun", "tag:body|body_mars", "weekday|1"],
        FIELDS,
        EMPTY,
      );

      expect(query.combinator).toBe("and");
      expect(query.rules).toHaveLength(2);
      expect(query.rules[0]).toMatchObject({
        path: ["tag:body"],
        value: ["body_sun", "body_mars"],
      });
      expect(query.rules[1]).toMatchObject({ path: ["weekday"], value: ["1"] });
    });

    it("keeps the rules the list does not edit, and replaces the ones it does", () => {
      const query = toFilterQuery(["tag:body|body_venus", "add|text"], FIELDS, {
        ...EMPTY,
        rules: [
          {
            id: "old",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_sun"],
          },
          TEXT_RULE,
        ],
      });

      expect(query.rules).toHaveLength(2);
      expect(query.rules[0]).toMatchObject({ id: "text-rule" });
      expect(query.rules[1]).toMatchObject({ value: ["body_venus"] });
    });

    it("drops an attribute's rule once none of its values is ticked", () => {
      const query = toFilterQuery([], FIELDS, {
        ...EMPTY,
        rules: [
          {
            id: "old",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: ["body_sun"],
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
      expect(canPick({ label: "Hour", value: "add|hour" })).toBe(true);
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
