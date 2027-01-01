import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";

import { useOperatorChoices } from "./use-operator-choices";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type { Attribute } from "../../../../../attribute-menu/attribute-menu.types";
import type { FacetPlace } from "../../../../facet-actions.types";

const { indexAttributes, isPickedRule } = renderHook(() => useAttributeIndex())
  .result.current;
const { listChoices: listChoicesWith } = renderHook(() => useOperatorChoices())
  .result.current;
const { listComparisons } = renderHook(() => useValueComparisons()).result
  .current;

const listChoices = (
  index: Parameters<typeof listChoicesWith>[0],
  query: Parameters<typeof listChoicesWith>[1],
  place: FacetPlace,
): ReturnType<typeof listChoicesWith> =>
  listChoicesWith(index, query, { ...place, isPickedRule, listComparisons });

const EMPTY: QueryState = { display: [], layout: "table" };
const FACTS: Readonly<Record<string, Partial<Attribute>>> = {
  color: { isMultivalued: true, operators: ["IS", "ALL_OF", "ANY"] },
  finish: { operators: ["IS", "ALL_OF"] },
  label: { operators: ["CONTAINS", "IS"] },
  place: { operators: ["ANY"] },
  weight: { operators: ["BETWEEN", "AT_LEAST"] },
};
const index = indexAttributes(
  SAMPLE_ATTRIBUTES.map((attribute) => ({
    ...attribute,
    ...FACTS[attribute.slug],
  })),
);

const filtered = (rule: QueryFilterRule): QueryState => ({
  ...EMPTY,
  filtering: { rules: [rule] },
});
const offer = (rule: QueryFilterRule): ReturnType<typeof listChoices> =>
  listChoices(index, filtered(rule), { at: 0, strip: "filter" });
const labels = (rule: QueryFilterRule): string[] =>
  offer(rule).map(({ label }) => label);
const choose = (rule: QueryFilterRule, label: string): unknown =>
  offer(rule).find((choice) => choice.label === label)?.next.filtering
    ?.rules[0];

const RED: QueryFilterRule = {
  field: "color",
  operator: "IS",
  values: ["red"],
};

describe("listChoices", () => {
  it("offers is any of and is none of over a step's ranges", () => {
    const rule: QueryFilterRule = {
      field: "weight-by-ten",
      operator: "IS",
      values: ["10"],
    };

    expect(labels(rule)).toStrictEqual(["is any of", "is none of"]);
    expect(choose(rule, "is none of")).toStrictEqual({
      ...rule,
      negated: true,
    });
  });

  it("offers what a category's operators list", () => {
    expect(labels(RED)).toStrictEqual([
      "is any of",
      "is none of",
      "is all of",
      "any value",
      "no value",
    ]);
    // Not multivalued, so no record holds all of two.
    expect(labels({ ...RED, field: "finish" })).toStrictEqual([
      "is any of",
      "is none of",
    ]);
    expect(labels({ ...RED, field: "shape" })).toStrictEqual([
      "is any of",
      "is none of",
    ]);
  });

  it("offers only any value and no value on a whole filter", () => {
    const whole = { operator: "ANY", values: ["red"] } as const;

    expect(labels({ ...whole, field: "color" })).toStrictEqual([
      "any value",
      "no value",
    ]);
    expect(labels({ ...whole, field: "look" })).toStrictEqual([
      "any value",
      "no value",
    ]);
    expect(choose({ ...whole, field: "color" }, "no value")).toStrictEqual({
      field: "color",
      negated: true,
      operator: "ANY",
      values: ["red"],
    });
  });

  it("marks the one held, which changes nothing", () => {
    const query = filtered(RED);
    const [held, other] = listChoices(index, query, {
      at: 0,
      strip: "filter",
    });

    expect([held?.isHeld, other?.isHeld]).toStrictEqual([true, false]);
    expect(held?.next).toBe(query);
  });

  it("keeps picks between comparisons of picks, and drops them for any", () => {
    expect(choose(RED, "is none of")).toStrictEqual({ ...RED, negated: true });
    expect(choose({ ...RED, negated: true }, "is all of")).toStrictEqual({
      ...RED,
      operator: "ALL_OF",
    });
    expect(choose(RED, "no value")).toStrictEqual({
      field: "color",
      negated: true,
      operator: "ANY",
      values: [],
    });
  });

  it("offers a number's words, keeping its values where they mean something", () => {
    const rule: QueryFilterRule = {
      either: "or-1",
      field: "weight",
      operator: "BETWEEN",
      values: ["5", "9"],
    };

    expect(labels(rule)).toStrictEqual([
      "is between",
      "is not between",
      "is at least",
    ]);
    expect(choose(rule, "is at least")).toStrictEqual({
      either: "or-1",
      field: "weight",
      operator: "AT_LEAST",
      values: ["5"],
    });
    expect(
      choose({ ...rule, operator: "AT_LEAST", values: ["5"] }, "is between"),
    ).toStrictEqual({
      ...rule,
      values: ["5", ""],
    });
  });

  it("offers any value and no value to a typed attribute that lists them", () => {
    const typed = indexAttributes(
      SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "weight"
          ? { ...attribute, operators: ["BETWEEN", "ANY"] }
          : attribute,
      ),
    );
    const list = (rule: QueryFilterRule): ReturnType<typeof listChoices> =>
      listChoices(typed, filtered(rule), { at: 0, strip: "filter" });
    const between: QueryFilterRule = {
      field: "weight",
      operator: "BETWEEN",
      values: ["1", "5"],
    };

    expect(list(between).map(({ label }) => label)).toStrictEqual([
      "is between",
      "is not between",
      "any value",
      "no value",
    ]);
    expect(list(between)[3]?.next.filtering?.rules).toStrictEqual([
      { field: "weight", negated: true, operator: "ANY", values: [] },
    ]);
    expect(
      list({ field: "weight", operator: "ANY", values: [] }).map(
        ({ label }) => label,
      ),
    ).toStrictEqual(["any value", "no value"]);
  });

  it.each([
    ["is at most", ["1", "5"], ["5"]],
    ["is less than", ["1", "5"], ["5"]],
    ["is at least", ["1", "5"], ["1"]],
    ["is more than", ["1", "5"], ["1"]],
    ["is", ["1", "5"], ["1"]],
    ["is at most", ["1", ""], ["1"]],
    ["is at least", ["", "5"], ["5"]],
    ["is at least", ["", ""], []],
    ["is", [], []],
  ])("takes for %s from %j the end %j", (label, values, kept) => {
    const typed = indexAttributes(
      SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "weight"
          ? {
              ...attribute,
              operators: [
                "BETWEEN",
                "IS",
                "AT_MOST",
                "LESS_THAN",
                "AT_LEAST",
                "GREATER_THAN",
              ],
            }
          : attribute,
      ),
    );
    const rule: QueryFilterRule = {
      field: "weight",
      operator: "BETWEEN",
      values,
    };
    const chosen = listChoices(typed, filtered(rule), {
      at: 0,
      strip: "filter",
    }).find((choice) => choice.label === label);

    expect(chosen?.next.filtering?.rules[0]?.values).toStrictEqual(kept);
  });

  it("makes an upper bound the far end of a between", () => {
    const rule: QueryFilterRule = {
      field: "weight",
      operator: "AT_LEAST",
      values: ["5"],
    };

    expect(choose(rule, "is between")).toStrictEqual({
      ...rule,
      operator: "BETWEEN",
      values: ["5", ""],
    });

    const typed = indexAttributes(
      SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "weight"
          ? { ...attribute, operators: ["BETWEEN", "AT_MOST"] }
          : attribute,
      ),
    );
    const [between] = listChoices(
      typed,
      filtered({ ...rule, operator: "AT_MOST" }),
      {
        at: 0,
        strip: "filter",
      },
    );

    expect(between?.next.filtering?.rules[0]?.values).toStrictEqual(["", "5"]);
  });

  it("leaves a between with no ends unfinished", () => {
    expect(
      choose(
        { field: "weight", operator: "AT_LEAST", values: [] },
        "is between",
      ),
    ).toStrictEqual({ field: "weight", operator: "BETWEEN", values: [] });
  });

  it("offers a text's words", () => {
    const rule: QueryFilterRule = {
      field: "label",
      operator: "IS",
      values: ["ab"],
    };

    // The value panel's words and order, in which "is" has no negative.
    expect(labels(rule)).toStrictEqual(["is", "contains", "does not contain"]);
    expect(choose(rule, "does not contain")).toStrictEqual({
      ...rule,
      negated: true,
      operator: "CONTAINS",
    });
  });

  it("offers a group's steps, replacing the facet", () => {
    const query: QueryState = {
      ...EMPTY,
      grouping: { facets: ["weight-by-ten", "color"] },
    };
    const steps = listChoices(index, query, { at: 0, strip: "group" });

    expect(steps.map(({ label }) => label)).toStrictEqual([
      "By ten",
      "By hundred",
    ]);
    expect(steps[0]?.next).toBe(query);
    expect(steps[1]?.next.grouping).toStrictEqual({
      facets: ["weight-by-hundred", "color"],
    });
    expect(listChoices(index, query, { at: 1, strip: "group" })).toStrictEqual(
      [],
    );
  });

  it("offers nothing for what is not loaded", () => {
    expect(offer({ ...RED, field: "tone" })).toStrictEqual([]);
  });

  it("offers nothing for a place no longer there", () => {
    for (const strip of ["filter", "group"] as const) {
      expect(listChoices(index, EMPTY, { at: 0, strip })).toStrictEqual([]);
    }
  });

  it("offers only any value and no value where nothing can be picked", () => {
    expect(labels({ ...RED, field: "place" })).toStrictEqual([
      "any value",
      "no value",
    ]);
  });

  it("offers a typed attribute filtered by its values what picks them", () => {
    const valued = indexAttributes([
      ...SAMPLE_ATTRIBUTES,
      {
        ...BARE_ATTRIBUTE,
        name: "heavy",
        parents: [{ order: 1, slug: "weight" }],
        slug: "heavy",
      },
    ]);
    const query = filtered({
      field: "weight",
      operator: "IS",
      values: ["heavy"],
    });

    expect(
      listChoices(valued, query, { at: 0, strip: "filter" }).map(
        ({ label }) => label,
      ),
    ).toStrictEqual(["is any of", "is none of"]);
  });

  it("offers no any value on a typed attribute's picked values, the panel's to ask", () => {
    const valued = indexAttributes([
      ...SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "weight"
          ? {
              ...attribute,
              isMultivalued: true,
              operators: ["IS", "ALL_OF", "ANY"],
            }
          : attribute,
      ),
      {
        ...BARE_ATTRIBUTE,
        name: "heavy",
        parents: [{ order: 1, slug: "weight" }],
        slug: "heavy",
      },
    ]);
    const query = filtered({
      field: "weight",
      operator: "IS",
      values: ["heavy"],
    });

    expect(
      listChoices(valued, query, { at: 0, strip: "filter" }).map(
        ({ label }) => label,
      ),
    ).toStrictEqual(["is any of", "is none of", "is all of"]);
  });
});
