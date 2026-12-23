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
  toRangeBounds,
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
  QueryAttributeRow,
  QueryCatalog,
  QueryFilterRule,
  QueryRangeFilter,
} from "../../query-bar.types";
import type { FilterFacetContext } from "./filter-strip.types";
import type { ReactNode } from "react";

// 🌎 Public Functions

/** The rules after the opener ticks or clears each of some values. */
export function toChangedRules(
  rules: readonly QueryFilterRule[],
  toggled: readonly string[],
  attributes: readonly QueryAttribute[],
): QueryFilterRule[] {
  let next = [...rules];

  // One function, so that a pick's call stack has room for its callees.
  for (const value of toggled) {
    const isText = value.startsWith(TEXT_PREFIX);

    if (isText || value.startsWith(RANGE_PREFIX)) {
      const field = value.slice(value.indexOf(":") + 1);
      const attribute = attributes.find((entry) => entry.slug === field);
      const others = toWithoutKind(next, attribute, { field, isText });

      if (others.length === next.length) {
        others.push(
          isText
            ? toTextRule(field, listTextOperators(attribute))
            : toRangeRule(field),
        );
      }

      next = others;
      continue;
    }

    const [field = "", slug = ""] = value.split("/");
    const index = next.findIndex(
      (rule) => rule.operator === "IS" && !rule.negated && rule.field === field,
    );

    next =
      index === -1
        ? [...next, { field, operator: "IS", values: [slug] }]
        : toToggledRules(next, index, [slug]);
  }

  return next;
}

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

  const icons: ReactNode[] = [];

  for (const slug of rule.values) {
    const option = findOption(offered, slug);

    icons.push(option?.icon);
    names.push(option?.name ?? slug);
    values.push(`${rule.field}/${slug}`);
  }

  const [first = "Any value"] = names;
  const operator = rule.negated === true ? "none" : "any";

  return {
    icon: attribute?.icon,
    key: JSON.stringify(rule),
    label: attribute?.name ?? rule.field,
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
        icon: icons.length === 1 ? icons[0] : undefined,
        key: "values",
        label: names.length > 1 ? `${first} +${names.length - 1}` : first,
        menu: {
          items: toNodes(offered, `${rule.field}/`),
          limit: context.toLimit((added) => {
            const next = [...rule.values];

            for (const value of added) {
              next.push(value.slice(rule.field.length + 1));
            }

            return [
              ...rules.slice(0, index),
              { ...rule, values: next },
              ...rules.slice(index + 1),
            ];
          }),
          multiple: true,
          onValueChange: (next) => {
            const { added, removed } = toChanges(values, next);
            const toggled = toSlugs(rule.field, [...added, ...removed]);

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
  rows: readonly QueryAttributeRow[],
): {
  items: QueryMenuNode[];
  picked: string[];
  targets: QueryMenuNode[];
  texts: ReadonlySet<QueryFilterRule>;
  toLimit: FilterFacetContext["toLimit"];
  toPicked: (toggled: readonly string[]) => QueryFilterRule[];
} {
  const { attributes } = catalog;
  const { discrete, kinds } = toKinds(attributes);
  const branches = toNodes(rows);
  const items = toBranches(branches, discrete, false);
  const targets = toBranches(branches, discrete, true);
  const texts = new Set<QueryFilterRule>();

  for (const rule of rules) {
    if (isTextRule(rule, attributes)) texts.add(rule);
  }

  // Those with no options of their own are listed under their kind.
  for (const { label, prefix } of KINDS) {
    const offered = kinds.get(prefix);

    if (offered !== undefined) {
      const branch = toKindBranch(label, prefix, toNodes(offered, prefix));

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
    toPicked: (toggled) =>
      toChangedRules(rules, splitCallerValues(toggled).catalog, attributes),
  };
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
  const bounds = toRangeBounds(rule);

  if (bounds.outside === true && wasBounded) {
    label =
      start !== "" && end !== ""
        ? `outside ${start} to below ${end}`
        : `outside ${label}`;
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

/**
 * The attributes' branches that filter by options, or their move targets,
 * within their categories.
 */
function toBranches(
  branches: readonly QueryMenuNode[],
  discrete: ReadonlyMap<string, string | undefined>,
  isTarget: boolean,
): QueryMenuNode[] {
  const found: QueryMenuNode[] = [];

  for (const branch of branches) {
    const { children = [], disabled, icon, label, links, note, value } = branch;

    if (value.startsWith(CATEGORY_PREFIX)) {
      const within = toBranches(children, discrete, isTarget);

      if (within.length > 0) found.push({ ...branch, children: within });

      continue;
    }

    if (!discrete.has(value)) continue;

    const prefix = discrete.get(value);
    const target = { disabled, icon, label, links, note, value };

    if (prefix === undefined) {
      found.push(isTarget ? target : branch);
      continue;
    }

    // An ellipsis would add its valueless rule in bulk, so it is solo.
    const kind = {
      label: prefix === RANGE_PREFIX ? "Range" : "Text",
      solo: true,
      value: `${prefix}${value}`,
    };

    found.push(
      isTarget
        ? {
            ...target,
            children: [{ label: "Values", value }, kind],
            value: `both:${value}`,
          }
        : { ...branch, children: [...children, kind] },
    );
  }

  return found;
}

/** A kind's branch, with no ellipsis: valueless rules mean nothing in bulk. */
function toKindBranch(
  label: string,
  value: string,
  children: QueryMenuNode[],
): QueryMenuNode {
  for (const child of children) {
    if (child.children !== undefined) child.plain = true;
  }

  return { children, label, plain: true, value };
}

/**
 * The attributes filtered by options, with their range or text, and the rest
 * by kind.
 */
function toKinds(attributes: readonly QueryAttribute[]): {
  discrete: ReadonlyMap<string, string | undefined>;
  kinds: ReadonlyMap<string, readonly QueryAttribute[]>;
} {
  const discrete = new Map<string, string | undefined>();
  const kinds = new Map<string, QueryAttribute[]>();

  for (const attribute of attributes) {
    if (!attribute.strips.includes("filter")) continue;

    const { continuous } = attribute;
    let prefix = continuous?.kind === "number" ? RANGE_PREFIX : undefined;

    const operators = continuous?.kind === "text" ? continuous.operators : [];

    // An IS beside options picks them, so alone it is no text to offer.
    for (const operator of operators) {
      if (operator !== "IS" || !attribute.discrete) prefix = TEXT_PREFIX;
    }

    if (attribute.discrete) {
      discrete.set(attribute.slug, prefix);
    } else if (prefix !== undefined) {
      kinds.set(prefix, [...(kinds.get(prefix) ?? []), attribute]);
    }
  }

  return { discrete, kinds };
}

/** The filter slugs of an attribute's menu values. */
function toSlugs(field: string, values: readonly string[]): string[] {
  return values.map((value) => value.slice(field.length + 1));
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

/** The rules less those of an attribute's range, or of its text. */
function toWithoutKind(
  rules: readonly QueryFilterRule[],
  attribute: QueryAttribute | undefined,
  { field, isText }: Readonly<{ field: string; isText: boolean }>,
): QueryFilterRule[] {
  const others: QueryFilterRule[] = [];

  for (const rule of rules) {
    // An IS beside options picks them, so it is no text rule.
    const isPick = rule.operator === "IS" && attribute?.discrete;
    const isTicked = isText
      ? rule.operator !== "BETWEEN" && !isPick
      : rule.operator === "BETWEEN";

    if (rule.field !== field || !isTicked) others.push(rule);
  }

  return others;
}
