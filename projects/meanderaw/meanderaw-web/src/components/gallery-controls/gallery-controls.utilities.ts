import {
  DEFAULT_ROWS_FILTER,
  MAXIMUM_FILTER_DEPTH,
  MAXIMUM_FILTER_ENTRIES,
  OPERATOR_INPUTS,
  OPERATORS_BY_TYPE,
  ROWS_FILTER_FIELD,
  SHAPE_FILTER_FIELDS,
} from "./gallery-controls.constants";

import type {
  MeanderFilterGroupInput,
  MeanderFilterRuleInput,
} from "../../graphql/generated/operations";
import type { GalleryCharacteristic } from "../../hooks/use-meanders/use-meanders.types";
import type {
  FilterField,
  FilterFieldType,
  FilterGroup,
  FilterNode,
  FilterRule,
  FilterValue,
  RowsFilter,
} from "./gallery-controls.types";

// 🌎 Public Functions

/**
 * Counts the rules and groups a tree holds in all, the root excepted, which
 * is what the API caps.
 */
export function countEntries(group: FilterGroup): number {
  let count = 0;

  for (const node of group.rules) {
    count += "rules" in node ? 1 + countEntries(node) : 1;
  }

  return count;
}

/**
 * Builds the picker's fields: the shape fields, then the catalog.
 */
export function createFilterFields(
  characteristics: readonly GalleryCharacteristic[],
): FilterField[] {
  const fields = [...SHAPE_FILTER_FIELDS];

  for (const characteristic of characteristics) {
    fields.push({
      category: characteristic.category,
      description: characteristic.description,
      isInteger: false,
      isPattern: characteristic.isPattern,
      key: characteristic.key,
      label: characteristic.name,
      type: characteristic.valueType === "boolean" ? "boolean" : "number",
      valueCounts: characteristic.valueCounts,
    });
  }

  return fields;
}

/**
 * Whether a rule is complete; a lattice rule awaiting its text is kept, yet neither counts nor reaches the API.
 */
export function isFinished(rule: FilterRule): boolean {
  return typeof rule.value !== "string" || rule.value.trim() !== "";
}

/**
 * Whether a tree is within the API's caps on nesting and on size.
 */
export function isWithinLimits(group: FilterGroup): boolean {
  return (
    measureDepth(group) <= MAXIMUM_FILTER_DEPTH &&
    countEntries(group) <= MAXIMUM_FILTER_ENTRIES
  );
}

/**
 * Measures how deep groups nest, the root being level 1.
 */
export function measureDepth(group: FilterGroup): number {
  let deepest = 0;

  for (const node of group.rules) {
    if ("rules" in node) {
      deepest = Math.max(deepest, measureDepth(node));
    }
  }

  return deepest + 1;
}

/**
 * Puts a range's ends in order, low first, as the API takes it.
 */
export function normalizeRule(rule: FilterRule): FilterRule {
  const { value } = rule;

  return Array.isArray(value) && value[0] > value[1]
    ? { ...rule, value: [value[1], value[0]] }
    : rule;
}

/**
 * Drops from a filter a link carried every rule the catalog cannot answer,
 * and the groups that leaves empty; none when nothing is left.
 */
export function sanitizeFilter(
  group: FilterGroup | undefined,
  fields: readonly FilterField[],
): FilterGroup | undefined {
  if (group === undefined) {
    return undefined;
  }

  const clean = pruneGroup({
    ...group,
    rules: keepUsableNodes(group.rules, fields),
  });

  return clean.rules.length === 0 || !isWithinLimits(clean) ? undefined : clean;
}

/**
 * Keeps a linked rows rule that is a whole-number comparison, ranges low first; else the default.
 */
export function sanitizeRows(rows: RowsFilter | undefined): RowsFilter {
  if (
    rows === undefined ||
    !OPERATORS_BY_TYPE.number.includes(rows.operator) ||
    !hasSoundValue(rows)
  ) {
    return DEFAULT_ROWS_FILTER;
  }

  const { operator, value } = normalizeRule(toRowsRule(rows));

  return { operator, value };
}

// 🔏 Private Functions

/**
 * Words the rows rule and the tree as the API's filter argument: the rows
 * rule ANDed with the tree, whatever the tree's own combinator.
 */
export function toFilterInput(
  group: FilterGroup | undefined,
  rows: RowsFilter,
): MeanderFilterGroupInput {
  const tree = toTreeInput(group);

  return {
    combinator: "AND",
    rules: [toRuleInput(toRowsRule(rows))],
    ...(tree !== undefined && { groups: [tree] }),
  };
}

/**
 * Names the rows filter as the rule it is, on the rows field.
 */
export function toRowsRule(rows: RowsFilter): FilterRule {
  return { field: ROWS_FILTER_FIELD.key, ...rows };
}

// 🔏 Private Functions

/**
 * Whether every number a rule carries is finite, and whole where the field
 * takes whole numbers only.
 */
function hasSoundNumbers(rule: FilterRule, field: FilterField): boolean {
  const { value } = rule;
  const numbers = typeof value === "number" ? [value] : [];

  if (Array.isArray(value)) {
    numbers.push(...value);
  }

  return numbers.every((number) =>
    field.isInteger ? Number.isSafeInteger(number) : Number.isFinite(number),
  );
}

/**
 * Whether the value suits the operator: whole numbers, a pair for a range.
 */
function hasSoundValue({ operator, value }: RowsFilter): boolean {
  if (operator === "between") {
    return (
      Array.isArray(value) &&
      value.every((number) => Number.isSafeInteger(number))
    );
  }

  return typeof value === "number" && Number.isSafeInteger(value);
}

/**
 * Keeps the nodes the catalog can answer: known fields with an operator and value they take.
 */
function keepUsableNodes(
  nodes: readonly FilterNode[],
  fields: readonly FilterField[],
): FilterNode[] {
  const kept: FilterNode[] = [];

  for (const node of nodes) {
    if ("rules" in node) {
      kept.push({ ...node, rules: keepUsableNodes(node.rules, fields) });
      continue;
    }

    const field = fields.find(({ key }) => key === node.field);

    if (
      field !== undefined &&
      OPERATORS_BY_TYPE[field.type].includes(node.operator) &&
      typeOfValue(node.value) === field.type &&
      (node.operator === "between") === Array.isArray(node.value) &&
      hasSoundNumbers(node, field)
    ) {
      kept.push(normalizeRule(node));
    }
  }

  return kept;
}

/**
 * Drops every group left with nothing in it, the root excepted.
 */
function pruneGroup(group: FilterGroup): FilterGroup {
  const rules: FilterNode[] = [];

  for (const node of group.rules) {
    if (!("rules" in node)) {
      rules.push(node);
      continue;
    }

    const pruned = pruneGroup(node);

    if (pruned.rules.length > 0) {
      rules.push(pruned);
    }
  }

  return { ...group, rules };
}

/**
 * Builds a group's input from its combinator, rules and nested groups.
 */
function toGroupInput(
  group: FilterGroup,
  rules: MeanderFilterRuleInput[],
  groups: MeanderFilterGroupInput[],
): MeanderFilterGroupInput | undefined {
  if (rules.length === 0 && groups.length === 0) {
    return undefined;
  }

  return {
    combinator: group.combinator === "and" ? "AND" : "OR",
    ...(groups.length > 0 && { groups }),
    ...(rules.length > 0 && { rules }),
  };
}

/**
 * Words a rule's value as the API's input holds it.
 */
function toRuleInput(rule: FilterRule): MeanderFilterRuleInput {
  const { field, operator, value } = rule;
  const input = { field, operator: OPERATOR_INPUTS[operator] };

  if (typeof value === "boolean") {
    return { ...input, flag: value };
  }

  if (typeof value === "string") {
    return { ...input, text: value };
  }

  return {
    ...input,
    numbers:
      typeof value === "number" ? [value] : value.toSorted((a, b) => a - b),
  };
}

/**
 * Words a tree as the API's group input, or none when it holds no rule.
 */
function toTreeInput(
  group: FilterGroup | undefined,
): MeanderFilterGroupInput | undefined {
  if (group === undefined) {
    return undefined;
  }

  const rules: MeanderFilterRuleInput[] = [];
  const groups: MeanderFilterGroupInput[] = [];

  for (const node of group.rules) {
    if (!("rules" in node)) {
      if (isFinished(node)) {
        rules.push(toRuleInput(node));
      }

      continue;
    }

    const nested = toTreeInput(node);

    if (nested !== undefined) {
      groups.push(nested);
    }
  }

  return toGroupInput(group, rules, groups);
}

/**
 * The kind of field a value belongs to.
 */
function typeOfValue(value: FilterValue): FilterFieldType {
  if (typeof value === "boolean") {
    return "boolean";
  }

  return typeof value === "string" ? "text" : "number";
}
