import { useCallback } from "react";

import { flattenFilterRules } from "@codebase/presentation";

import { useGroupStripItems } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import { TAG_NODE_DATA } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items.constants";
import {
  DERIVED_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../../../use-filter-query/event-filters.constants";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import {
  ADD_FIELD_PREFIX,
  COMBINATOR,
  OPTION_SECTION,
  VALUE_SEPARATOR,
} from "./use-filter-cascader.constants";

import type { UseGroupStripItemsResult } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items.types";
import type {
  EventFilterField,
  EventFilterOption,
  EventFilterQuery,
  EventFilterRule,
} from "../../../use-filter-query/event-filters.types";
import type {
  DescribeTagOption,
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
  const { isOfferedRow, nestBySection, settleFieldPicks } =
    useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers
  const createItems = useCallback(
    (fields: readonly EventFilterField[]): CascaderNode[] =>
      createFilterItems(fields, describeTagOption, nestBySection),
    [describeTagOption, nestBySection],
  );
  const canPick = useCallback(
    (node: CascaderNode): boolean =>
      !node.value.startsWith(`field${VALUE_SEPARATOR}`) && isOfferedRow(node),
    [isOfferedRow],
  );

  const settleValues = useCallback(
    (
      next: readonly string[],
      previous: readonly string[],
      field: Readonly<EventFilterField>,
    ): string[] =>
      field.id.startsWith(TAG_FIELD_PREFIX)
        ? settleFieldPicks(next, previous, {
            all: field.options?.map((option) => option.value) ?? [],
            field: field.id.slice(TAG_FIELD_PREFIX.length),
          })
        : [...next],
    [settleFieldPicks],
  );
  /** The filter ticked values mean, after the rules the list cannot edit. */
  const toFilterQuery = useCallback(
    (
      ticked: readonly string[],
      fields: readonly EventFilterField[],
      query: EventFilterQuery,
    ): EventFilterQuery => {
      const pickFields = listPickFields(fields);
      const addFields = listAddFields(fields);
      const rules = flattenFilterRules(query);
      const kept = keepRules(rules, { addFields, pickFields, ticked });

      return {
        combinator: COMBINATOR,
        id: query.id,
        rules: [
          ...kept,
          ...toPickedRules(ticked, pickFields, { rules, settleValues }),
          ...toDraftRules(ticked, addFields, kept),
        ],
        type: "group",
      };
    },
    [settleValues],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    canPick,
    createFilterItems: createItems,
    settleValues,
    toFilterQuery,
    toFilterValue,
    toPickedValues,
  };
}

/**
 * The attributes to filter by: tag fields under their headings, each with its values by section, then the rest.
 */
function createFilterItems(
  fields: readonly EventFilterField[],
  describeOption: DescribeTagOption,
  nestBySection: UseGroupStripItemsResult["nestBySection"],
): CascaderNode[] {
  const tagged: { node: CascaderNode; section: null | string | undefined }[] =
    [];
  const others: CascaderNode[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const field of listPickFields(fields)) {
    const entries: { node: CascaderNode; section: string | undefined }[] = [];

    for (const option of field.options ?? []) {
      entries.push({
        node: toCascaderNode(
          option,
          describeOption,
          `${field.id}${VALUE_SEPARATOR}${option.value}`,
        ),
        section: OPTION_SECTION.safeParse(option.data).data?.section,
      });
    }

    const nodes = nestBySection(entries, `section:${field.id}:`);

    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      tagged.push({
        node: toFieldNode(field, nodes, true),
        section: field.section,
      });
    } else {
      others.push(toFieldNode(field, nodes, false));
    }
  }

  /** A field row, with its own checkbox only when its tag field is filterable. */
  function toFieldNode(
    field: EventFilterField,
    nodes: CascaderNode[],
    tagRoot: boolean,
  ): CascaderNode {
    const keywords = [field.label];

    if (typeof field.section === "string") {
      keywords.push(field.section);
    }

    return {
      children: nodes,
      ...(tagRoot && field.selectable !== true
        ? { data: { folder: true } }
        : {}),
      ...(field.description === undefined
        ? {}
        : { description: field.description }),
      ...(field.icon === undefined ? {} : { icon: field.icon }),
      keywords,
      label: field.label,
      value: tagRoot
        ? `${field.id}${VALUE_SEPARATOR}${field.id.slice(TAG_FIELD_PREFIX.length)}`
        : `field${VALUE_SEPARATOR}${field.id}`,
    };
  }

  others.push(...toAddNodes(listAddFields(fields)));

  return [...nestBySection(tagged, "heading:"), ...others];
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
  const data = TAG_NODE_DATA.safeParse(option.data).data;

  return {
    ...(data === undefined ? {} : { data }),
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

/**
 * What to tick for a filter: each value its rules pick.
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
 * One rule for each pick field with ticked values, a tag field's as its one key when all are meant.
 */
function toPickedRules(
  ticked: readonly string[],
  pickFields: readonly EventFilterField[],
  context: Readonly<{
    rules: readonly EventFilterRule[];
    settleValues: UseFilterCascaderResult["settleValues"];
  }>,
): EventFilterRule[] {
  const picked: EventFilterRule[] = [];

  for (const field of pickFields) {
    const prefix = `${field.id}${VALUE_SEPARATOR}`;
    const previous = context.rules.find(
      (rule) =>
        rule.path[0] === field.id && rule.operator === field.defaultOperator,
    )?.value;
    const values = context.settleValues(
      ticked
        .filter((leaf) => leaf.startsWith(prefix))
        .map((leaf) => leaf.slice(prefix.length)),
      Array.isArray(previous) ? previous.map(String) : [],
      field,
    );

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
 * The rows to tick for a field's picks: a row for each value, listed or not.
 */
function toPickedValues(
  field: EventFilterField,
  picked: readonly string[],
): string[] {
  return picked.map((id) => `${field.id}${VALUE_SEPARATOR}${id}`);
}
