import {
  splitCallerValues,
  toLoadStatus,
  toNodes,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import {
  countFilterNodes,
  findOption,
  toChanges,
} from "../../query-bar.utilities";

import { OPERATOR_NAMES, RANGE_PREFIX } from "./filter-strip.constants";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryCatalogField,
  QueryCatalogOption,
  QueryFilterRule,
  QueryNumberOperator,
} from "../../query-bar.types";
import type {
  FilterFacetContext,
  GroupFilterRule,
  RangeFilterRule,
} from "./filter-strip.types";

// 🌎 Public Functions

/** Why a rule cannot take a value, when the new one would pass the cap. */
export function toBlockedReason(
  next: QueryFilterRule,
  context: FilterFacetContext,
): string | undefined {
  const { index, rules } = context;
  const replaced = toReplacedRules(rules, index, next);
  const limit =
    countFilterNodes(replaced) > countFilterNodes(rules)
      ? context.toLimit(() => replaced)
      : undefined;

  return limit?.blocks([]) === true ? limit.reason : undefined;
}

/** The rules after the opener ticks or clears each of some values. */
export function toChangedRules(
  rules: readonly QueryFilterRule[],
  toggled: readonly string[],
  fields: readonly QueryCatalogField[] = [],
): QueryFilterRule[] {
  let next = [...rules];

  for (const value of toggled) {
    if (value.startsWith(RANGE_PREFIX)) {
      const field = value.slice(RANGE_PREFIX.length);

      next = toToggledField(next, toFieldRule(field, fields));
      continue;
    }

    const [group = "", slug = ""] = value.split("/");
    let index = -1;

    for (const [at, rule] of next.entries()) {
      if ("group" in rule && rule.group === group && rule.operator === "any") {
        index = at;
        break;
      }
    }

    next =
      index === -1
        ? [...next, { filters: [slug], group, operator: "any" }]
        : toToggledRules(next, index, [slug]);
  }

  return next;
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

/** A group rule's facet: its group, operator and values buttons. */
export function toGroupFacet(
  rule: GroupFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onLoadFilters, onRules, options, rules } = context;
  const group = findOption(catalog.groups, rule.group);
  const names: string[] = [];
  const values: string[] = [];

  for (const slug of rule.filters) {
    names.push(findOption(group?.filters ?? [], slug)?.name ?? slug);
    values.push(`${rule.group}/${slug}`);
  }

  const toOperated = ([next]: readonly string[]): QueryFilterRule[] =>
    toReplacedRules(rules, index, {
      ...rule,
      operator: next === "none" ? "none" : "any",
    });
  const [first = "Any value"] = names;
  const [only] = rule.filters.length === 1 ? rule.filters : [];

  return {
    icon: group?.icon,
    key: JSON.stringify(rule),
    label: group?.name ?? rule.group,
    menu: toMoveMenu(rule, context),
    options: {
      ...options,
      onAnother: () => {
        const next: QueryFilterRule[] = [...rules];

        next.splice(index + 1, 0, {
          filters: [],
          group: rule.group,
          operator: "any",
        });
        onRules(next);
      },
    },
    segments: [
      toOperatorSegment(
        {
          current: rule.operator,
          items: [
            { label: OPERATOR_NAMES.any, value: "any" },
            { label: OPERATOR_NAMES.none, value: "none" },
          ],
          label: OPERATOR_NAMES[rule.operator],
          toRules: toOperated,
        },
        context,
      ),
      {
        icon:
          only === undefined
            ? undefined
            : findOption(group?.filters ?? [], only)?.icon,
        key: "values",
        label: names.length > 1 ? `${first} +${names.length - 1}` : first,
        menu: {
          items: toNodes(group?.filters ?? [], `${rule.group}/`),
          limit: context.toLimit((added) => {
            const filters = [...rule.filters];

            for (const value of added) {
              filters.push(value.slice(rule.group.length + 1));
            }

            return [
              ...rules.slice(0, index),
              { ...rule, filters },
              ...rules.slice(index + 1),
            ];
          }),
          multiple: true,
          onValueChange: (next) => {
            const { added, removed } = toChanges(values, next);
            const toggled = toSlugs(rule.group, [...added, ...removed]);

            if (toggled.length > 0) {
              onRules(toToggledRules(rules, index, toggled));
            }
          },
          status: toLoadStatus(group, context.failedGroups),
          value: values,
          verb: "Filter",
          ...(group?.placeholder === undefined
            ? {}
            : { placeholder: group.placeholder }),
        },
        onOpen: () => {
          onLoadFilters?.(rule.group);
        },
        title: names.length > 1 ? names.join(", ") : undefined,
      },
    ],
  };
}

/** The menu that moves a rule to another group or field, valueless. */
export function toMoveMenu(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryMenuModel {
  const { catalog, index, onRules, rules, targets } = context;
  const current = "field" in rule ? `${RANGE_PREFIX}${rule.field}` : rule.group;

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
          ? toFieldRule(
              next.slice(RANGE_PREFIX.length),
              catalog.fields,
              "values" in rule ? rule.operator : undefined,
            )
          : {
              filters: [],
              group: next,
              operator: "group" in rule ? rule.operator : "any",
            },
      );
      onRules(replaced);
    },
    value: [current],
  };
}

/** What the opener ticks, where a rule can move, and what a tick makes. */
export function toOpener(
  catalog: QueryCatalog,
  rules: readonly QueryFilterRule[],
): {
  picked: string[];
  ranges: QueryMenuNode;
  targets: QueryMenuNode[];
  toLimit: FilterFacetContext["toLimit"];
  toPicked: (toggled: readonly string[]) => QueryFilterRule[];
} {
  const numeric: QueryCatalogOption[] = [];

  for (const field of catalog.fields) {
    if (field.numeric) numeric.push(field);
  }

  // Adding unbounded ranges in bulk means nothing, so no ellipsis beneath.
  const ranges = {
    children: toNodes(numeric, RANGE_PREFIX).map((node) =>
      node.children === undefined ? node : { ...node, plain: true },
    ),
    label: "Range",
    plain: true,
    value: RANGE_PREFIX,
  };

  return {
    picked: toPickedValues(rules),
    ranges,
    targets: [...toNodes(catalog.groups), ranges],
    // The caller's rows make no rule.
    toLimit: toFilterLimit(catalog.limits?.filterNodes),
    toPicked: (toggled) =>
      toChangedRules(rules, splitCallerValues(toggled).catalog, catalog.fields),
  };
}

/** A facet's operator button, whose pick replaces the rule. */
export function toOperatorSegment(
  operator: Readonly<{
    current: string;
    items: NonNullable<QueryFacetSegmentModel["menu"]>["items"];
    label: string;
    toRules: (picked: readonly string[]) => readonly QueryFilterRule[];
  }>,
  context: FilterFacetContext,
): QueryFacetSegmentModel {
  const { current, items, label, toRules } = operator;

  return {
    key: "operator",
    label,
    menu: {
      items,
      limit: context.toLimit(toRules),
      multiple: false,
      onValueChange: (next) => {
        context.onRules(toRules(next));
      },
      value: [current],
    },
  };
}

/** What the opener ticks: each numeric field's rule and group's first "any" rule. */
export function toPickedValues(rules: readonly QueryFilterRule[]): string[] {
  const picked: string[] = [];
  const ticked = new Set<string>();

  for (const rule of rules) {
    if ("field" in rule) {
      picked.push(`${RANGE_PREFIX}${rule.field}`);
    } else if (rule.operator === "any" && !ticked.has(rule.group)) {
      ticked.add(rule.group);

      for (const slug of rule.filters) {
        picked.push(`${rule.group}/${slug}`);
      }
    }
  }

  return picked;
}

/** A range rule's bounds button. */
export function toRangeSegment(
  rule: RangeFilterRule,
  context: FilterFacetContext,
  option: QueryCatalogField | undefined,
): QueryFacetSegmentModel {
  const { index, onRules, renderPanel, rules } = context;
  const { field, ...bounds } = rule;
  const { end, outside, start } = bounds;
  let label = end === undefined ? "any value" : `below ${end}`;

  if (start !== undefined) {
    label =
      end === undefined ? `from ${start}` : `from ${start} to below ${end}`;
  }

  const isUnbounded = start === undefined && end === undefined;

  if (outside === true && !isUnbounded) {
    label =
      start !== undefined && end !== undefined
        ? `outside ${start} to below ${end}`
        : `outside ${label}`;
  }

  // Any bounds take the same room, so one stands for those not yet typed.
  const toBlocked = (isOutside: boolean): string | undefined =>
    toBlockedReason({ field, outside: isOutside, start: 0 }, context);

  return {
    key: "bounds",
    label,
    panel: (close) =>
      renderPanel({ bounds, limits: option }, toBlocked, (next) => {
        close();

        const isBounded = next.start !== undefined || next.end !== undefined;
        const wasBounded = start !== undefined || end !== undefined;
        const replaced = [...rules];

        // Clearing the last bound removes the rule; an unbounded one stays.
        if (isBounded || wasBounded) {
          replaced.splice(index, 1, ...(isBounded ? [{ ...next, field }] : []));
          onRules(replaced);
        }
      }),
  };
}

// 🔏 Private Functions

/** A field's new valueless rule, keeping an operator it also takes. */
function toFieldRule(
  field: string,
  fields: readonly QueryCatalogField[],
  operator?: QueryNumberOperator,
): QueryFilterRule {
  let operators: readonly QueryNumberOperator[] = [];

  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const entry of fields) {
    if (entry.slug === field) operators = entry.operators ?? operators;
  }

  const next =
    operator !== undefined && operators.includes(operator)
      ? operator
      : operators[0];

  return next === undefined ? { field } : { field, operator: next, values: [] };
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

/** The filter slugs of a group's menu values. */
function toSlugs(group: string, values: readonly string[]): string[] {
  return values.map((value) => value.slice(group.length + 1));
}

/** The rules with a field's rules removed, or its new one added. */
function toToggledField(
  rules: readonly QueryFilterRule[],
  added: QueryFilterRule,
): QueryFilterRule[] {
  const others: QueryFilterRule[] = [];

  for (const rule of rules) {
    if (!("field" in rule && "field" in added && rule.field === added.field)) {
      others.push(rule);
    }
  }

  return others.length === rules.length ? [...rules, added] : others;
}

/** The rules with a rule's filters toggled, less a rule left with none. */
function toToggledRules(
  rules: readonly QueryFilterRule[],
  index: number,
  slugs: readonly string[],
): QueryFilterRule[] {
  const rule = rules[index];
  const next = [...rules];

  if (rule !== undefined && "group" in rule) {
    const filters = new Set(rule.filters);

    for (const slug of slugs) {
      if (!filters.delete(slug)) {
        filters.add(slug);
      }
    }

    next.splice(
      index,
      1,
      ...(filters.size === 0 ? [] : [{ ...rule, filters: [...filters] }]),
    );
  }

  return next;
}
