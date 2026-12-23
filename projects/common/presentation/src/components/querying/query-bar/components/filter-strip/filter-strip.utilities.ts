import {
  splitCallerValues,
  toLoadStatus,
  toNodes,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { CATEGORY_PREFIX } from "../../query-bar.constants";
import {
  countFilterNodes,
  findDiscrete,
  findOption,
  toChanges,
} from "../../query-bar.utilities";

import {
  listTextOperators,
  toDiscreteRule,
  toMoveMenu,
  toRangeRule,
  toReplacedRules,
  toTextRule,
} from "./components/move-menu/move-menu.utilities";
import { isTextRule } from "./components/text-panel/text-panel.utilities";
import {
  KINDS,
  OPERATOR_NAMES,
  RANGE_PREFIX,
  TEXT_PREFIX,
} from "./filter-strip.constants";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryCatalogNodeOption,
  QueryFilterRule,
  QueryRangeFilter,
} from "../../query-bar.types";
import type { FilterFacetContext } from "./filter-strip.types";

// 🌎 Public Functions

/** A discrete rule's facet: its attribute, operator and values buttons. */
export function toDiscreteFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onLoadOptions, onRules, options, rules } = context;
  const attribute = findDiscrete(catalog.attributes, rule.field);
  const offered = attribute?.discrete?.options ?? [];
  const names: string[] = [];
  const values: string[] = [];

  for (const slug of rule.values) {
    names.push(findOption(offered, slug)?.name ?? slug);
    values.push(`${rule.field}/${slug}`);
  }

  const [first = "Any value"] = names;
  const [only] = rule.values.length === 1 ? rule.values : [];
  const operator = rule.negated === true ? "none" : "any";

  return {
    icon: attribute?.icon,
    key: JSON.stringify(rule),
    label: findOption(catalog.attributes, rule.field)?.name ?? rule.field,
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
          limit: context.toLimit(([next]) => [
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
        icon: only === undefined ? undefined : findOption(offered, only)?.icon,
        key: "values",
        label: names.length > 1 ? `${first} +${names.length - 1}` : first,
        menu: {
          items: toNodes(offered, `${rule.field}/`),
          limit: context.toLimit((added) => {
            const picks = [...rule.values];

            for (const value of added) {
              picks.push(value.slice(rule.field.length + 1));
            }

            return [
              ...rules.slice(0, index),
              { ...rule, values: picks },
              ...rules.slice(index + 1),
            ];
          }),
          multiple: true,
          onValueChange: (next) => {
            const { added, removed } = toChanges(values, next);
            const toggled: string[] = [];

            for (const value of [...added, ...removed]) {
              toggled.push(value.slice(rule.field.length + 1));
            }

            if (toggled.length > 0) {
              onRules(toToggledRules(rules, index, toggled));
            }
          },
          status: toLoadStatus(attribute, context.failedAttributes),
          value: values,
          verb: "Filter",
        },
        onOpen: () => {
          onLoadOptions?.(rule.field);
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
          blocks: (added) => countFilterNodes(toNext(added)) > maximum,
          reason: `Filter limit reached: ${maximum} parts.`,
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
  toPicked: (toggled: readonly string[]) => QueryFilterRule[];
} {
  const prefixes = toPrefixes(catalog.attributes);
  const offered = toBranches(catalog.attributes, branches, prefixes);
  const items = toNodes(offered.items);
  const targets = toNodes(offered.targets);
  const texts = new Set<QueryFilterRule>();

  for (const rule of rules) {
    if (isTextRule(rule, catalog.attributes)) texts.add(rule);
  }

  // Those with no options of their own are listed under their kind.
  for (const { label, prefix } of KINDS) {
    const listed = catalog.attributes.filter(
      ({ discrete, slug, strips }) =>
        discrete === undefined &&
        strips.includes("filter") &&
        prefixes.get(slug) === prefix,
    );

    if (listed.length > 0) {
      const children = toNodes(listed, prefix);
      const branch = { children, label, plain: true, value: prefix };

      // Adding empty rules in bulk means nothing, so no ellipsis beneath.
      for (const child of children) child.plain = child.children !== undefined;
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
    // The caller's rows make no rule.
    toPicked: (toggled) => {
      let next = [...rules];

      for (const value of splitCallerValues(toggled).catalog) {
        next = toPickedRules(next, value, catalog.attributes);
      }

      return next;
    },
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
      return toToggledRules(rules, index, [slug]);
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
  const option = findOption(catalog.attributes, field);
  const [start = "", end = ""] = rule.values;
  let label = end === "" ? "any value" : `below ${end}`;

  if (start !== "") {
    label = end === "" ? `from ${start}` : `from ${start} to below ${end}`;
  }

  const wasBounded = start !== "" || end !== "";
  // Outside a range is the range negated.
  const bounds: QueryRangeFilter = {
    ...(start === "" ? {} : { start: Number(start) }),
    ...(end === "" ? {} : { end: Number(end) }),
    ...(rule.negated === true ? { outside: true } : {}),
  };

  if (rule.negated === true && wasBounded) {
    label = `outside ${start !== "" && end !== "" ? `${start} to below ${end}` : label}`;
  }

  // Any bounds take the same room, so one stands for those not yet typed.
  const toBlocked = (isOutside: boolean): string | undefined => {
    const next = toReplacedRules(
      rules,
      index,
      toRangeRule(field, { outside: isOutside, start: 0 }),
    );
    const limit =
      countFilterNodes(next) > countFilterNodes(rules)
        ? context.toLimit(() => next)
        : undefined;

    return limit?.blocks([field]) === true ? limit.reason : undefined;
  };

  return {
    icon: option?.icon,
    key: JSON.stringify(rule),
    label: option?.name ?? field,
    menu: toMoveMenu(rule, context),
    options,
    segments: [
      {
        key: "bounds",
        label,
        panel: (close) =>
          renderPanel(bounds, toBlocked, (next: QueryRangeFilter) => {
            close();

            const isBounded =
              next.start !== undefined || next.end !== undefined;
            const replaced = [...rules];

            // Clearing the last bound removes the rule; an unbounded one stays.
            if (isBounded || wasBounded) {
              replaced.splice(
                index,
                1,
                ...(isBounded ? [toRangeRule(field, next)] : []),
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
): { items: QueryCatalogNodeOption[]; targets: QueryCatalogNodeOption[] } {
  const items: QueryCatalogNodeOption[] = [];
  const targets: QueryCatalogNodeOption[] = [];
  const nodes = new Map<string, QueryMenuNode>();

  for (const branch of branches) {
    // A category holds its attributes' branches.
    for (const node of branch.value.startsWith(CATEGORY_PREFIX)
      ? (branch.children ?? [])
      : [branch]) {
      nodes.set(node.value, node);
    }
  }

  for (const {
    category,
    children,
    discrete,
    name,
    slug,
    strips,
  } of attributes) {
    const node = nodes.get(slug);

    if (!discrete || !node || !strips.includes("filter")) continue;

    const { children: offered = [], disabled, icon, label, links, note } = node;
    const prefix = prefixes.get(slug);
    const kind = {
      label: prefix === RANGE_PREFIX ? "Range" : "Text",
      value: `${prefix}${slug}`,
    };
    const target = {
      disabled,
      icon,
      label,
      links,
      note,
      value: slug,
    };

    items.push({
      category,
      name,
      node: prefix
        ? // An empty rule is picked alone, never with the options in bulk.
          { ...node, children: [...offered, { ...kind, solo: true }] }
        : node,
      slug,
    });
    targets.push({
      category,
      // Nested attributes are targets beneath their parent.
      children,
      name,
      node: prefix
        ? {
            ...target,
            children: [{ label: "Values", value: slug }, kind],
            value: `both:${slug}`,
          }
        : target,
      slug,
    });
  }

  return { items, targets };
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

/** The rules with a rule's options toggled, less a rule left with none. */
function toToggledRules(
  rules: readonly QueryFilterRule[],
  index: number,
  slugs: readonly string[],
): QueryFilterRule[] {
  const rule = rules[index];
  const next = [...rules];

  if (rule !== undefined) {
    const values = new Set(rule.values);

    for (const slug of slugs) {
      if (!values.delete(slug)) {
        values.add(slug);
      }
    }

    next.splice(
      index,
      1,
      ...(values.size === 0 ? [] : [{ ...rule, values: [...values] }]),
    );
  }

  return next;
}
