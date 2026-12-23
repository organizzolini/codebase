import {
  countFilterNodes,
  findDiscrete,
  nameOf,
  toLoadStatus,
  toNodes,
  toToggled,
} from "../../query-bar.utilities";

import { OPERATOR_NAMES, RANGE_PREFIX } from "./filter-strip.constants";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryFilterRule,
  QueryRangeBounds,
} from "../../query-bar.types";
import type { FilterFacetContext } from "./filter-strip.types";

// 🌎 Public Functions

/** A discrete rule's facet: its attribute, operator and values buttons. */
export function toDiscreteFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onLoadFilters, onRules, options, rules } = context;
  const group = findDiscrete(catalog.attributes, rule.field);
  const offered = group?.discrete?.options ?? [];
  const names: string[] = [];
  const values: string[] = [];

  for (const slug of rule.values) {
    names.push(nameOf(offered, slug));
    values.push(`${rule.field}/${slug}`);
  }

  const [first = "Any value"] = names;
  const operator = rule.negated === true ? "none" : "any";

  return {
    key: JSON.stringify(rule),
    label: nameOf(catalog.attributes, rule.field),
    menu: toMoveMenu(rule, context),
    options: {
      ...options,
      onAnother: () => {
        const next: QueryFilterRule[] = [...rules];

        next.splice(index + 1, 0, toDiscreteRule(rule.field, []));
        onRules(next);
      },
    },
    segments: [
      {
        key: "operator",
        label: OPERATOR_NAMES[operator],
        menu: {
          items: [
            { label: OPERATOR_NAMES.any, value: "any" },
            { label: OPERATOR_NAMES.none, value: "none" },
          ],
          limit: context.toLimit((next) => [
            ...rules.slice(0, index),
            { ...rule, negated: next === "none" },
            ...rules.slice(index + 1),
          ]),
          multiple: false,
          onValueChange: ([next]) => {
            onRules(
              toReplacedRules(
                rules,
                index,
                toDiscreteRule(rule.field, rule.values, next === "none"),
              ),
            );
          },
          value: [operator],
        },
      },
      {
        key: "values",
        label: names.length > 1 ? `${first} +${names.length - 1}` : first,
        menu: {
          items: toNodes(offered, `${rule.field}/`),
          limit: context.toLimit((next) => [
            ...rules.slice(0, index),
            {
              ...rule,
              values: [...rule.values, next.slice(rule.field.length + 1)],
            },
            ...rules.slice(index + 1),
          ]),
          multiple: true,
          onValueChange: (next) => {
            const toggled = toToggled(values, next);

            if (toggled !== undefined) {
              const slug = toggled.slice(rule.field.length + 1);

              onRules(toToggledRules(rules, index, slug));
            }
          },
          status: toLoadStatus(group, context.failedGroups),
          value: values,
        },
        onOpen: () => {
          onLoadFilters?.(rule.field);
        },
        title: names.length > 1 ? names.join(", ") : undefined,
      },
    ],
  };
}

/** What disables the picks whose rules would pass a cap. */
export function toFilterLimit(
  maximum: number | undefined,
): FilterFacetContext["toLimit"] {
  return (toNext) =>
    maximum === undefined
      ? undefined
      : {
          blocks: (next) => countFilterNodes(toNext(next)) > maximum,
          reason: `Filter limit reached: ${maximum} parts.`,
        };
}

/** The opener's menu, what it ticks, where a rule can move, and ticking. */
export function toOpener(
  catalog: QueryCatalog,
  rules: readonly QueryFilterRule[],
  branches: readonly QueryMenuNode[],
): {
  items: QueryMenuNode[];
  picked: string[];
  targets: QueryMenuNode[];
  toPicked: (toggled: string) => QueryFilterRule[];
} {
  const { items, targets } = toBranches(catalog.attributes, branches);
  // Text has no filter to offer yet.
  const numeric = catalog.attributes.filter(
    ({ continuous, discrete, strips }) =>
      discrete === undefined &&
      continuous?.kind === "number" &&
      strips.includes("filter"),
  );

  if (numeric.length > 0) {
    const ranges: QueryMenuNode = {
      children: toNodes(numeric, RANGE_PREFIX),
      label: "Range",
      value: RANGE_PREFIX,
    };

    items.push(ranges);
    targets.push(ranges);
  }

  return {
    items,
    picked: toPickedValues(rules),
    targets,
    toPicked: (toggled) => toPickedRules(rules, toggled),
  };
}

/** The rules after the opener ticks a value, or clears its tick. */
export function toPickedRules(
  rules: readonly QueryFilterRule[],
  toggled: string,
): QueryFilterRule[] {
  if (toggled.startsWith(RANGE_PREFIX)) {
    const field = toggled.slice(RANGE_PREFIX.length);
    const others: QueryFilterRule[] = [];

    for (const rule of rules) {
      if (!(rule.operator === "BETWEEN" && rule.field === field)) {
        others.push(rule);
      }
    }

    return others.length === rules.length
      ? [...rules, toRangeRule(field)]
      : others;
  }

  const [field = "", slug = ""] = toggled.split("/");

  for (const [index, rule] of rules.entries()) {
    if (rule.operator === "IS" && !rule.negated && rule.field === field) {
      return toToggledRules(rules, index, slug);
    }
  }

  return [...rules, toDiscreteRule(field, [slug])];
}

/** What the opener ticks: each range, and each attribute's first "any" rule. */
export function toPickedValues(rules: readonly QueryFilterRule[]): string[] {
  const picked: string[] = [];
  const ticked = new Set<string>();

  for (const rule of rules) {
    if (rule.operator === "BETWEEN") {
      picked.push(`${RANGE_PREFIX}${rule.field}`);
    } else if (
      rule.operator === "IS" &&
      !rule.negated &&
      !ticked.has(rule.field)
    ) {
      ticked.add(rule.field);

      for (const slug of rule.values) {
        picked.push(`${rule.field}/${slug}`);
      }
    }
  }

  return picked;
}

/** A range rule's facet: its attribute and bounds buttons. */
export function toRangeFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, renderPanel, rules } = context;
  const { field } = rule;
  const [start = "", end = ""] = rule.values;
  let label = end === "" ? "any value" : `below ${end}`;

  if (start !== "") {
    label = end === "" ? `from ${start}` : `from ${start} to below ${end}`;
  }

  const bounds: QueryRangeBounds = {
    ...(start === "" ? {} : { start: Number(start) }),
    ...(end === "" ? {} : { end: Number(end) }),
  };
  // A first bound adds a part, which a full filter has no room for.
  const limit = context.toLimit(() => [
    ...rules,
    { field, operator: "BETWEEN", values: ["0", ""] },
  ]);
  const wasBounded = start !== "" || end !== "";
  const blocked =
    !wasBounded && limit?.blocks(field) === true ? limit.reason : undefined;

  return {
    key: JSON.stringify(rule),
    label: nameOf(catalog.attributes, field),
    menu: toMoveMenu(rule, context),
    options,
    segments: [
      {
        key: "bounds",
        label: rule.negated === true ? `not ${label}` : label,
        panel: (close) =>
          renderPanel(bounds, blocked, (next: QueryRangeBounds) => {
            close();

            const isBounded =
              next.start !== undefined || next.end !== undefined;
            const replaced = [...rules];

            // Clearing the last bound removes the rule; an unbounded one stays.
            if (isBounded || wasBounded) {
              const { values } = toRangeRule(field, next);

              replaced.splice(
                index,
                1,
                ...(isBounded ? [{ ...rule, values }] : []),
              );
              onRules(replaced);
            }
          }),
      },
    ],
  };
}

// 🔏 Private Functions

/**
 * Each discrete attribute's branch and move target, a numeric one offering its
 * range there too. `branches` holds one per attribute.
 */
function toBranches(
  attributes: readonly QueryAttribute[],
  branches: readonly QueryMenuNode[],
): { items: QueryMenuNode[]; targets: QueryMenuNode[] } {
  const items: QueryMenuNode[] = [];
  const targets: QueryMenuNode[] = [];

  // By position, since a slug may be listed again for another strip.
  for (const [index, attribute] of attributes.entries()) {
    const { continuous, discrete, slug, strips } = attribute;
    const node = branches[index];

    if (!discrete || !node || !strips.includes("filter")) continue;

    const { children = [], label, links, note } = node;
    const target = { label, links, note, value: slug };

    if (continuous?.kind === "number") {
      const range = { label: "Range", value: `${RANGE_PREFIX}${slug}` };

      items.push({ ...node, children: [...children, range] });
      targets.push({
        ...target,
        children: [{ label: "Values", value: slug }, range],
        value: `both:${slug}`,
      });
    } else {
      items.push(node);
      targets.push(target);
    }
  }

  return { items, targets };
}

/** A rule picking options, negated for "is none of". */
function toDiscreteRule(
  field: string,
  values: readonly string[],
  negated = false,
): QueryFilterRule {
  return { field, ...(negated ? { negated } : {}), operator: "IS", values };
}

/** The menu that moves a rule to another attribute, valueless. */
function toMoveMenu(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryMenuModel {
  const { index, onRules, rules, targets } = context;
  const current =
    rule.operator === "BETWEEN" ? `${RANGE_PREFIX}${rule.field}` : rule.field;

  return {
    items: targets,
    multiple: false,
    onValueChange: ([next]) => {
      if (next === undefined || next === current) {
        return;
      }

      const replaced = [...rules];

      replaced.splice(
        index,
        1,
        next.startsWith(RANGE_PREFIX)
          ? toRangeRule(next.slice(RANGE_PREFIX.length))
          : toDiscreteRule(
              next,
              [],
              rule.operator === "IS" && rule.negated === true,
            ),
      );
      onRules(replaced);
    },
    value: [current],
  };
}

/** A range rule of the bounds, an open side written "". */
function toRangeRule(
  field: string,
  { end, start }: QueryRangeBounds = {},
): QueryFilterRule {
  return {
    field,
    operator: "BETWEEN",
    values: [String(start ?? ""), String(end ?? "")],
  };
}

/** The rules with the one at an index replaced. */
function toReplacedRules(
  rules: readonly QueryFilterRule[],
  index: number,
  rule: QueryFilterRule,
): QueryFilterRule[] {
  const next = [...rules];

  next.splice(index, 1, rule);

  return next;
}

/** The rules with one option toggled, less a rule left with none. */
function toToggledRules(
  rules: readonly QueryFilterRule[],
  index: number,
  slug: string,
): QueryFilterRule[] {
  const rule = rules[index];
  const next = [...rules];

  if (rule !== undefined) {
    const values = new Set(rule.values);

    if (!values.delete(slug)) {
      values.add(slug);
    }

    next.splice(
      index,
      1,
      ...(values.size === 0 ? [] : [{ ...rule, values: [...values] }]),
    );
  }

  return next;
}
