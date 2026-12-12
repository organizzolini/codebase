import { useCallback } from "react";

import { flattenFilterRules } from "@codebase/presentation";

import { SIGN_ROOT_NAME } from "../../../../../components/events/event-query-menu/event-query-menu.constants";
import {
  DERIVED_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { SHARED_SEPARATOR } from "../../../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { useEventFilterFields } from "../../../../filter-strip/use-event-filter-fields/use-event-filter-fields";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useGroupLevels } from "../../../../group-strip/use-group-strip/hooks/use-group-levels/use-group-levels";

import {
  ADD_FIELD_PREFIX,
  COMBINATOR,
  OPTION_DEPTH,
  TAG_ALSO_UNDER,
  TAG_FOLDER,
  TAG_PARENT_VALUE,
  VALUE_SEPARATOR,
} from "./use-filter-cascader.constants";

import type {
  EventFilterField,
  EventFilterOption,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  DescribeTagOption,
  GroupStripTools,
  OptionEntry,
  UseFilterCascaderResult,
} from "./use-filter-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the Filter list offers and ticks, and the filter its ticks write.
 */
export function useFilterCascader(): UseFilterCascaderResult {
  // 🪝 Hooks
  const { describeTagOption } = useEventFilterFields();
  const { createTagParent } = useGroupLevels();
  const { isOfferedRow, nestZodiacNodes } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers
  const createItems = useCallback(
    (fields: readonly EventFilterField[]): CascaderNode[] =>
      createFilterItems(fields, describeTagOption, {
        createTagParent,
        nestZodiacNodes,
      }),
    [createTagParent, describeTagOption, nestZodiacNodes],
  );
  const isValue = useCallback(
    (node: CascaderNode): boolean =>
      !node.value.startsWith(`field${VALUE_SEPARATOR}`) && isOfferedRow(node),
    [isOfferedRow],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createFilterItems: createItems,
    isValue,
    toFilterQuery,
    toFilterValue,
    toPickedValues,
  };
}

/**
 * The attributes to filter by, each with the values it takes beneath it; the tag roots sit under a Tag row.
 */
function createFilterItems(
  fields: readonly EventFilterField[],
  describeOption: DescribeTagOption,
  tools: GroupStripTools,
): CascaderNode[] {
  const { createTagParent, nestZodiacNodes } = tools;
  const roots: CascaderNode[] = [];
  const others: CascaderNode[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const field of listPickFields(fields)) {
    const entries: OptionEntry[] = [];

    for (const option of field.options ?? []) {
      entries.push({
        depth: OPTION_DEPTH.safeParse(option.data).data?.depth ?? 0,
        node: toCascaderNode(option, describeOption, toRowValue(field, option)),
      });
    }

    const nodes = nestOptions(entries);
    const tagRoot = field.id.startsWith(TAG_FIELD_PREFIX);

    (tagRoot ? roots : others).push(toFieldNode(field, nodes, tagRoot));
  }

  /** A field row, with its own checkbox only when its tag root is filterable. */
  function toFieldNode(
    field: EventFilterField,
    nodes: CascaderNode[],
    tagRoot: boolean,
  ): CascaderNode {
    return {
      children: field.label === SIGN_ROOT_NAME ? nestZodiacNodes(nodes) : nodes,
      ...(tagRoot && field.selectable !== true
        ? { data: { folder: true } }
        : {}),
      ...(field.description === undefined
        ? {}
        : { description: field.description }),
      ...(field.icon === undefined ? {} : { icon: field.icon }),
      keywords: [field.label],
      label: field.label,
      value: tagRoot
        ? `${field.id}${VALUE_SEPARATOR}${field.id.slice(TAG_FIELD_PREFIX.length)}`
        : `field${VALUE_SEPARATOR}${field.id}`,
    };
  }

  others.push(...toAddNodes(listAddFields(fields)));

  return roots.length === 0
    ? others
    : [{ ...createTagParent(roots), value: TAG_PARENT_VALUE }, ...others];
}

/**
 * The rules the list does not edit: not a pick field's own, nor an added field's whose box is clear.
 */
function keepRules(
  rules: readonly EventFilterRule[],
  edited: Readonly<{
    addFields: readonly EventFilterField[];
    pickFields: readonly EventFilterField[];
    ticked: readonly string[];
  }>,
): EventFilterRule[] {
  const kept: EventFilterRule[] = [];

  for (const rule of rules) {
    const isPicked = edited.pickFields.some(
      (field) =>
        field.id === rule.path[0] && field.defaultOperator === rule.operator,
    );
    const isDropped = edited.addFields.some(
      (field) =>
        field.id === rule.path[0] &&
        !edited.ticked.includes(`${ADD_FIELD_PREFIX}${field.id}`),
    );

    if (!isPicked && !isDropped) {
      kept.push(rule);
    }
  }

  return kept;
}

/**
 * The fields a row adds a rule for: those with no values to pick, bar the date range.
 */
function listAddFields(
  fields: readonly EventFilterField[],
): EventFilterField[] {
  const adds: EventFilterField[] = [];

  for (const field of fields) {
    if (
      field.id !== DERIVED_FIELD_IDS.date &&
      !(field.type === "multiselect" && field.options !== undefined) &&
      !field.id.startsWith(TAG_FIELD_PREFIX)
    ) {
      adds.push(field);
    }
  }

  return adds;
}

/**
 * The fields a list can filter by: those that pick among a set of values.
 */
function listPickFields(
  fields: readonly EventFilterField[],
): EventFilterField[] {
  const picks: EventFilterField[] = [];

  // A loop rather than a filtering callback keeps the call stacks shallow.
  for (const field of fields) {
    if (field.type === "multiselect" && field.options !== undefined) {
      picks.push(field);
    }
  }

  return picks;
}

/**
 * A field's values as nodes, nested by depth where they carry one, such as a tag root's tags.
 */
function nestOptions(entries: readonly OptionEntry[]): CascaderNode[] {
  const roots: CascaderNode[] = [];
  // The last node seen at each depth, which the next one deeper joins.
  const parents: CascaderNode[] = [];

  for (const { depth, node } of entries) {
    const parent = parents[depth - 1];

    if (parent === undefined) {
      roots.push(node);
    } else {
      parent.children = [...(parent.children ?? []), node];
    }

    parents[depth] = node;
    parents.length = depth + 1;
  }

  return roots;
}

/**
 * One row for each field a list adds a rule for, which ticks once the field has a rule.
 */
function toAddNodes(fields: readonly EventFilterField[]): CascaderNode[] {
  const nodes: CascaderNode[] = [];

  for (const field of fields) {
    nodes.push({
      ...(field.description === undefined
        ? {}
        : { description: field.description }),
      ...(field.icon === undefined ? {} : { icon: field.icon }),
      keywords: [field.label],
      label: field.label,
      value: `${ADD_FIELD_PREFIX}${field.id}`,
    });
  }

  return nodes;
}

/**
 * One option as a node: its note and count beneath its name, its icon and keywords, and its value under the field's.
 */
function toCascaderNode(
  option: EventFilterOption,
  describeOption: DescribeTagOption,
  value: string,
): CascaderNode {
  const description = describeOption(option) ?? option.description;
  const isFolder = TAG_FOLDER.safeParse(option.data).data?.folder === true;

  return {
    ...(isFolder ? { data: { folder: true } } : {}),
    ...(description === undefined ? {} : { description }),
    ...(option.icon === undefined ? {} : { icon: option.icon }),
    ...(option.keywords === undefined ? {} : { keywords: option.keywords }),
    label: option.label,
    value,
  };
}

/**
 * A draft rule for each added field ticked with no rule yet: its default operator and no value, which the link leaves out.
 */
function toDraftRules(
  ticked: readonly string[],
  addFields: readonly EventFilterField[],
  kept: readonly EventFilterRule[],
): EventFilterRule[] {
  const drafts: EventFilterRule[] = [];

  for (const field of addFields) {
    const isRuled = kept.some((rule) => rule.path[0] === field.id);

    if (!isRuled && ticked.includes(`${ADD_FIELD_PREFIX}${field.id}`)) {
      drafts.push({
        id: `${field.id}-added`,
        operator: field.defaultOperator ?? "",
        path: [field.id],
        type: "rule",
        value: null,
      });
    }
  }

  return drafts;
}

/** The filter ticked values mean: one rule per field with picks, all must hold, after the rules the list does not edit. */
function toFilterQuery(
  ticked: readonly string[],
  fields: readonly EventFilterField[],
  query: EventFilterQuery,
): EventFilterQuery {
  const pickFields = listPickFields(fields);
  const addFields = listAddFields(fields);
  const kept = keepRules(flattenFilterRules(query), {
    addFields,
    pickFields,
    ticked,
  });

  return {
    combinator: COMBINATOR,
    id: query.id,
    rules: [
      ...kept,
      ...toPickedRules(ticked, pickFields),
      ...toDraftRules(ticked, addFields, kept),
    ],
    type: "group",
  };
}

/**
 * What to tick for a filter: each value its rules pick, every row of a tag under several parents.
 */
function toFilterValue(
  fields: readonly EventFilterField[],
  query: EventFilterQuery,
): string[] {
  const value: string[] = [];

  for (const rule of flattenFilterRules(query)) {
    const field = listPickFields(fields).find(
      (candidate) =>
        candidate.id === rule.path[0] &&
        candidate.defaultOperator === rule.operator,
    );

    if (field !== undefined && Array.isArray(rule.value)) {
      value.push(...toPickedValues(field, rule.value.map(String)));
    }
  }

  for (const field of listAddFields(fields)) {
    if (flattenFilterRules(query).some((rule) => rule.path[0] === field.id)) {
      value.push(`${ADD_FIELD_PREFIX}${field.id}`);
    }
  }

  return value;
}

/**
 * One rule for each pick field with ticked values.
 */
function toPickedRules(
  ticked: readonly string[],
  pickFields: readonly EventFilterField[],
): EventFilterRule[] {
  const picked: EventFilterRule[] = [];

  for (const field of pickFields) {
    const prefix = `${field.id}${VALUE_SEPARATOR}`;
    const values = ticked
      .filter((leaf) => leaf.startsWith(prefix))
      .map((leaf) => leaf.slice(prefix.length));

    if (values.length > 0) {
      picked.push({
        id: `${field.id}-picked`,
        operator: field.defaultOperator ?? "",
        path: [field.id],
        type: "rule",
        value: values,
      });
    }
  }

  return picked;
}

/**
 * The rows to tick for a field's picked tags: every row of each, a bare value for one no row lists.
 */
function toPickedValues(
  field: EventFilterField,
  picked: readonly string[],
): string[] {
  const rows = new Set<string>();
  const values: string[] = [];

  for (const option of field.options ?? []) {
    if (picked.includes(option.value)) {
      rows.add(option.value);
      values.push(toRowValue(field, option));
    }
  }

  for (const id of picked) {
    if (!rows.has(id)) {
      values.push(`${field.id}${VALUE_SEPARATOR}${id}`);
    }
  }

  return values;
}

/**
 * One row's value: the field and tag ids, plus the path for a tag under several parents.
 */
function toRowValue(
  field: EventFilterField,
  option: EventFilterOption,
): string {
  const shared =
    (TAG_ALSO_UNDER.safeParse(option.data).data?.alsoUnder ?? []).length > 0;
  const path = option.keywords?.[1];

  return `${field.id}${VALUE_SEPARATOR}${option.value}${
    shared && path !== undefined ? `${SHARED_SEPARATOR}${path}` : ""
  }`;
}
