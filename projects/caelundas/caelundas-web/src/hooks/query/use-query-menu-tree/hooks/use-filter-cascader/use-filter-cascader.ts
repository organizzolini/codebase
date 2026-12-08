import { useCallback } from "react";

import { flattenFilterRules } from "@codebase/presentation";

import {
  COMBINATOR,
  OPTION_DEPTH,
  TAG_ALSO_UNDER,
  TAG_FOLDER,
  TAG_PARENT_VALUE,
  VALUE_SEPARATOR,
} from "../../../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { SIGN_ROOT_NAME } from "../../../../../components/events/event-query-menu/event-query-menu.constants";
import { TAG_FIELD_PREFIX } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { SHARED_SEPARATOR } from "../../../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { useEventFilterFields } from "../../../../filter-strip/use-event-filter-fields/use-event-filter-fields";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useGroupLevels } from "../../../../group-strip/use-group-strip/hooks/use-group-levels/use-group-levels";

import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  DescribeTagOption,
  GroupStripTools,
  OptionEntry,
  UseFilterCascaderResult,
} from "./use-filter-cascader.types";
import type { CascaderNode, FilterOption } from "@codebase/presentation";

// 🧩 Hook

// 🔏 Private Functions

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

  return roots.length === 0
    ? others
    : [{ ...createTagParent(roots), value: TAG_PARENT_VALUE }, ...others];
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
 * One option as a node: its note and count beneath its name, its icon and keywords, and its value under the field's.
 */
function toCascaderNode(
  option: FilterOption,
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

/** The filter ticked values mean: one rule per field with picks, all must hold, after the rules the list does not edit. */
function toFilterQuery(
  ticked: readonly string[],
  fields: readonly EventFilterField[],
  query: EventFilterQuery,
): EventFilterQuery {
  const pickFields = listPickFields(fields);
  const kept: EventFilterRule[] = [];
  const picked: EventFilterRule[] = [];

  for (const rule of flattenFilterRules(query)) {
    const isPicked = pickFields.some(
      (field) =>
        field.id === rule.path[0] && field.defaultOperator === rule.operator,
    );

    if (!isPicked) {
      kept.push(rule);
    }
  }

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

  return {
    combinator: COMBINATOR,
    id: query.id,
    rules: [...kept, ...picked],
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

  return value;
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
function toRowValue(field: EventFilterField, option: FilterOption): string {
  const shared =
    (TAG_ALSO_UNDER.safeParse(option.data).data?.alsoUnder ?? []).length > 0;
  const path = option.keywords?.[1];

  return `${field.id}${VALUE_SEPARATOR}${option.value}${
    shared && path !== undefined ? `${SHARED_SEPARATOR}${path}` : ""
  }`;
}
