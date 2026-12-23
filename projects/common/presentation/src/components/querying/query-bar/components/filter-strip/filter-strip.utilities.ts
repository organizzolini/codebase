import {
  countFilterNodes,
  findDiscrete,
  nameOf,
  toLoadStatus,
  toNodes,
  toToggled,
} from "../../query-bar.utilities";

import {
  isTextRule,
  listTextOperators,
  toTextRule,
} from "./components/text-panel/text-panel.utilities";
import {
  KINDS,
  OPERATOR_NAMES,
  RANGE_PREFIX,
  TEXT_PREFIX,
} from "./filter-strip.constants";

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

/** The menu that moves a rule to another attribute, valueless. */
export function toMoveMenu(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryMenuModel {
  const { index, onRules, rules, targets, texts } = context;
  let current = rule.field;

  if (rule.operator === "BETWEEN") {
    current = `${RANGE_PREFIX}${rule.field}`;
  } else if (texts.has(rule)) {
    current = `${TEXT_PREFIX}${rule.field}`;
  }

  return {
    items: targets,
    multiple: false,
    onValueChange: ([next]) => {
      if (next !== undefined && next !== current) {
        onRules(
          toReplacedRules(rules, index, toMovedRule(rule, next, context)),
        );
      }
    },
    value: [current],
  };
}

/** The opener's menu, what it ticks, where rules move, and what is text. */
export function toOpener(
  catalog: QueryCatalog,
  rules: readonly QueryFilterRule[],
  branches: readonly QueryMenuNode[],
): {
  items: QueryMenuNode[];
  picked: string[];
  targets: QueryMenuNode[];
  texts: ReadonlySet<QueryFilterRule>;
  toLimit: FilterFacetContext["toLimit"];
  toPicked: (toggled: string) => QueryFilterRule[];
} {
  const { attributes } = catalog;
  const prefixes = toPrefixes(attributes);
  const { items, targets } = toBranches(attributes, branches, prefixes);
  const texts = new Set<QueryFilterRule>();

  for (const rule of rules) {
    if (isTextRule(rule, attributes)) texts.add(rule);
  }

  // Those with no options of their own are listed under their kind.
  for (const { label, prefix } of KINDS) {
    const offered = attributes.filter(
      ({ discrete, slug, strips }) =>
        discrete === undefined &&
        strips.includes("filter") &&
        prefixes.get(slug) === prefix,
    );

    if (offered.length > 0) {
      const children = toNodes(offered, prefix);
      const branch = { children, label, value: prefix };

      items.push(branch);
      targets.push(branch);
    }
  }

  return {
    items,
    picked: toPickedValues(rules, texts),
    targets,
    texts,
    toLimit: toFilterLimit(catalog.limits?.filterNodes),
    toPicked: (toggled) => toPickedRules(rules, toggled, attributes),
  };
}

/** The rules after the opener ticks a value, or clears its tick. */
export function toPickedRules(
  rules: readonly QueryFilterRule[],
  toggled: string,
  attributes: readonly QueryAttribute[],
): QueryFilterRule[] {
  const isText = toggled.startsWith(TEXT_PREFIX);

  if (isText || toggled.startsWith(RANGE_PREFIX)) {
    const prefix = isText ? TEXT_PREFIX : RANGE_PREFIX;
    const field = toggled.slice(prefix.length);
    const attribute = attributes.find((entry) => entry.slug === field);
    const others = rules.filter((rule) => {
      // An IS beside options picks them, so it is no text rule.
      const isPick = rule.operator === "IS" && attribute?.discrete;
      const isTicked = isText
        ? rule.operator !== "BETWEEN" && !isPick
        : rule.operator === "BETWEEN";

      return rule.field !== field || !isTicked;
    });

    if (others.length < rules.length) return others;

    const added = isText
      ? toTextRule(field, listTextOperators(attribute))
      : toRangeRule(field);

    return [...rules, added];
  }

  const [field = "", slug = ""] = toggled.split("/");

  for (const [index, rule] of rules.entries()) {
    if (rule.operator === "IS" && !rule.negated && rule.field === field) {
      return toToggledRules(rules, index, slug);
    }
  }

  return [...rules, toDiscreteRule(field, [slug])];
}

/** What the opener ticks: ranges, texts, and each first "any" rule. */
export function toPickedValues(
  rules: readonly QueryFilterRule[],
  texts: ReadonlySet<QueryFilterRule>,
): string[] {
  const picked: string[] = [];
  const ticked = new Set<string>();

  for (const rule of rules) {
    if (rule.operator === "BETWEEN") {
      picked.push(`${RANGE_PREFIX}${rule.field}`);
    } else if (texts.has(rule)) {
      picked.push(`${TEXT_PREFIX}${rule.field}`);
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

/** Each discrete attribute's branch and move target, with its range or text. */
function toBranches(
  attributes: readonly QueryAttribute[],
  branches: readonly QueryMenuNode[],
  prefixes: ReadonlyMap<string, string>,
): { items: QueryMenuNode[]; targets: QueryMenuNode[] } {
  const items: QueryMenuNode[] = [];
  const targets: QueryMenuNode[] = [];
  const nodes = new Map<string, QueryMenuNode>();

  for (const node of branches) nodes.set(node.value, node);

  for (const { discrete, slug, strips } of attributes) {
    const node = nodes.get(slug);

    if (!discrete || !node || !strips.includes("filter")) continue;

    const { children = [], label, links, note } = node;
    const prefix = prefixes.get(slug);
    const kind = {
      label: prefix === RANGE_PREFIX ? "Range" : "Text",
      value: `${prefix}${slug}`,
    };
    const target = { label, links, note, value: slug };
    const both = {
      ...target,
      children: [{ label: "Values", value: slug }, kind],
      value: `both:${slug}`,
    };

    items.push(prefix ? { ...node, children: [...children, kind] } : node);
    targets.push(prefix ? both : target);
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

/** The valueless rule a move to a target leaves. */
function toMovedRule(
  rule: QueryFilterRule,
  target: string,
  { catalog, texts }: FilterFacetContext,
): QueryFilterRule {
  if (target.startsWith(RANGE_PREFIX)) {
    return toRangeRule(target.slice(RANGE_PREFIX.length));
  }

  if (target.startsWith(TEXT_PREFIX)) {
    const field = target.slice(TEXT_PREFIX.length);
    const attribute = catalog.attributes.find((entry) => entry.slug === field);

    return toTextRule(field, listTextOperators(attribute), rule);
  }

  const isPick = rule.operator === "IS" && !texts.has(rule);

  return toDiscreteRule(target, [], isPick && rule.negated === true);
}

/** Leads each attribute's range or text in the menus, where it has either. */
function toPrefixes(
  attributes: readonly QueryAttribute[],
): ReadonlyMap<string, string> {
  const prefixes = new Map<string, string>();

  for (const { continuous, discrete, slug } of attributes) {
    if (continuous?.kind === "number") prefixes.set(slug, RANGE_PREFIX);

    if (continuous?.kind !== "text") continue;

    // An IS beside options picks them, so alone it is no text to offer.
    for (const operator of continuous.operators) {
      if (operator !== "IS" || discrete === undefined) {
        prefixes.set(slug, TEXT_PREFIX);
      }
    }
  }

  return prefixes;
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
