import { PICKING_OPERATORS } from "../../../../query-bar.constants";
import { NEGATED_PREFIX } from "../../../attribute-menu/components/value-panel/value-panel.constants";
import { listComparisons } from "../../../attribute-menu/components/value-panel/value-panel.utilities";
import { DAY, PICKING_WORDS } from "../../facet-actions.constants";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
} from "../../../attribute-menu/attribute-menu.types";
import type { FacetName, FacetPlace } from "../../facet-actions.types";

// 🌎 Public Functions

/**
 * Whether a filter's values are picked: any typed attribute's are typed, unless
 * they are all values it holds.
 */
export function isPickedRule(
  { attributes, inputs }: AttributeIndex,
  { field, values }: QueryFilterRule,
): boolean {
  if (!inputs.has(field)) return true;

  // A loop rather than callbacks keeps the call stacks shallow.
  for (const value of values) {
    let isHeld = false;

    for (const parent of attributes.get(value)?.parents ?? []) {
      isHeld ||= parent.slug === field;
    }

    if (!isHeld) return false;
  }

  return values.length > 0;
}

/** A facet in words for strips, menus and sheets; what is not loaded keeps its slug. */
export function toFacetName(
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
): FacetName {
  const rule = strip === "filter" ? query.filtering?.rules[at] : undefined;
  const level =
    strip === "sort"
      ? query.sorting?.levels[at]?.field
      : query.grouping?.levels[at];
  const field = rule?.field ?? level ?? "";
  // A step may share its slug with an attribute, which is what a filter names.
  const slug =
    strip === "filter" && index.attributes.has(field)
      ? field
      : (index.steps.get(field) ?? field);
  const attribute = index.attributes.get(slug);
  let operator: string | undefined, values: string | undefined;
  let headings = "";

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
    ({ headings, operator } = toGroupWords(index, query, { attribute, field }));
  }

  return {
    name: `${toName(index, { field, slug, strip })}${headings}`,
    operator,
    values,
  };
}

// 🔏 Private Functions

/** A level's step, where it has several, and the headings a link or a page narrows it to. */
function toGroupWords(
  { attributes }: AttributeIndex,
  query: QueryState,
  { attribute, field }: { attribute: Attribute | undefined; field: string },
): { headings: string; operator: string | undefined } {
  const steps = attribute?.groupingSteps ?? [];
  const headings: string[] = [];
  let operator: string | undefined;

  for (const step of steps) {
    if (steps.length > 1 && step.slug === field) operator = step.name;
  }

  for (const filter of query.grouping?.filters ?? []) {
    const heading = filter.slice(field.length + 1);

    if (filter.startsWith(`${field}/`)) {
      headings.push(attributes.get(heading)?.name ?? heading);
    }
  }

  return {
    headings: headings.length === 0 ? "" : `: ${headings.join(", ")}`,
    operator,
  };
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
  const name = attribute?.name ?? slug;

  // A step's own filter, of its ready-made ranges.
  for (const step of strip === "filter" && ranged.has(field)
    ? (attribute?.groupingSteps ?? [])
    : []) {
    if (step.slug === field) return step.name;
  }

  if (!attribute || attribute.parents.length > 0) return name;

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
