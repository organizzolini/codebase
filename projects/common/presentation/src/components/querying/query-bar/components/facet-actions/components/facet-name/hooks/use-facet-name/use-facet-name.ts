import {
  METRIC_PREFIX,
  PICKING_OPERATORS,
  VALUED_STRIPS,
} from "../../../../../../query-bar.constants";
import { NEGATED_PREFIX } from "../../../../../attribute-menu/components/value-panel/value-panel.constants";
import { DAY, PICKING_WORDS } from "../../../../facet-actions.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeIndex,
} from "../../../../../attribute-menu/attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseValueComparisonsResult } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.types";
import type { FacetName, FacetPlace } from "../../../../facet-actions.types";
import type { UseFacetNameResult } from "./use-facet-name.types";

// 🧩 Hook

/**
 * Words a facet for strips, menus and sheets, and typed values anywhere.
 */
export function useFacetName(): UseFacetNameResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toFacetName, toTyped };
}

// 🔏 Private Functions

/** A facet in words for strips, menus and sheets; what is not loaded keeps its slug. */
function toFacetName(
  index: AttributeIndex,
  query: QueryState,
  {
    at,
    isPickedRule,
    listComparisons,
    strip,
  }: FacetPlace & {
    isPickedRule: UseAttributeIndexResult["isPickedRule"];
    listComparisons: UseValueComparisonsResult["listComparisons"];
  },
): FacetName {
  const rule = strip === "filter" ? query.filtering?.rules[at] : undefined;
  const facet = {
    filter: rule?.field,
    group: query.grouping?.facets[at],
    select: query.selecting?.attributes[at],
    sort: query.sorting?.facets[at]?.field,
  }[strip];
  const field = facet ?? "";
  // A step may share its slug with an attribute, which is what these name.
  const slug =
    VALUED_STRIPS.has(strip) && index.attributes.has(field)
      ? field
      : (index.steps.get(field) ?? field);
  const attribute = index.attributes.get(slug);
  let operator: string | undefined, values: string | undefined;

  if (rule !== undefined) {
    const isPicked =
      attribute === undefined
        ? PICKING_OPERATORS.has(rule.operator)
        : isPickedRule(index, rule);

    if (rule.operator === "ANY" || isPicked) {
      ({ operator, values } = toPicked(index, rule));
    } else {
      // The rule's own comparison, listed or not, in the value panel's words.
      const { comparisons, held } = listComparisons(
        { operators: [rule.operator], valueType: attribute?.valueType },
        rule,
      );
      operator = comparisons.find(({ value }) => value === held)?.label;
      values = toTyped(rule.values, attribute?.valueType);
    }
  } else if (strip === "group") {
    operator = toStepName(attribute, field);
  }

  return { name: toName(index, { field, slug, strip }), operator, values };
}

/** An attribute's name, or in Filter its step's; a root's says how many it stands for. */
function toName(
  { attributes, children, covered, ranged }: AttributeIndex,
  {
    field,
    slug,
    strip,
  }: Pick<FacetPlace, "strip"> & { field: string; slug: string },
): string {
  const attribute = attributes.get(slug);
  // Not loaded, a metric goes by its own slug.
  const bare = slug.startsWith(METRIC_PREFIX)
    ? slug.slice(METRIC_PREFIX.length)
    : slug;
  const name = attribute?.name ?? bare;

  // A step's own filter, of its ready-made ranges.
  for (const step of strip === "filter" && ranged.has(field)
    ? (attribute?.groupingSteps ?? [])
    : []) {
    if (step.slug === field) return step.name;
  }

  // A selection writes a root out, so names one only for itself.
  if (!attribute || attribute.parents.length > 0 || strip === "select") {
    return name;
  }

  let count = 0;

  for (const child of children.get(slug) ?? []) {
    count += covered[strip].has(child.slug) ? 1 : 0;
  }

  return `${name} (${count})`;
}

/** A filter over picked values in words; any value's are its exceptions. */
function toPicked(
  { attributes, ranged }: AttributeIndex,
  { field, negated, operator, values }: QueryFilterRule,
): Pick<FacetName, "operator" | "values"> {
  const names: string[] = [];
  const ranges = new Map<string, string>();

  // A step's values are its ranges, whose slugs other steps repeat.
  for (const step of attributes.get(ranged.get(field) ?? "")?.groupingSteps ??
    []) {
    for (const { name, slug } of (step.slug === field && step.buckets) || []) {
      ranges.set(slug, name);
    }
  }

  for (const value of values) {
    names.push(ranges.get(value) ?? attributes.get(value)?.name ?? value);
  }

  const listed =
    names.length > 2 ? `${names.length} values` : names.join(", ") || undefined;
  const words =
    PICKING_WORDS[`${negated === true ? NEGATED_PREFIX : ""}${operator}`];

  if (operator !== "ANY") return { operator: words, values: listed ?? "value" };

  return {
    operator: listed === undefined ? words : `${words} except`,
    values: listed,
  };
}

/** A facet's step, where its attribute has several. */
function toStepName(
  attribute: Attribute | undefined,
  field: string,
): string | undefined {
  const steps = attribute?.groupingSteps ?? [];
  let name: string | undefined;

  for (const step of steps) {
    if (steps.length > 1 && step.slug === field) name = step.name;
  }

  return name;
}

/** Typed or dated values in words. A day has its year unless both ends are of this one. */
function toTyped(
  values: readonly string[],
  valueType: null | string | undefined,
): string {
  const years = new Set<string>();

  for (const value of values) {
    if (DAY.test(value)) years.add(value.slice(0, 4));
  }

  const isYearNeeded =
    years.size > 1 || !years.has(String(new Date().getFullYear()));
  const shown: string[] = [];

  for (const value of values) {
    let text = value;

    if (DAY.test(value)) {
      text = new Date(`${value}T00:00:00Z`).toLocaleDateString("en", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
        year: isYearNeeded ? "numeric" : undefined,
      });
    } else if (value !== "" && valueType === "TEXT") {
      text = `“${value}”`;
    }

    shown.push(text);
  }

  const [from = "", to = ""] = shown;

  if (!from && !to) return "value";

  if (shown.length !== 2) return from;

  if (from && to) return `${from} to ${to}`;

  return from ? `from ${from}` : `to ${to}`;
}
