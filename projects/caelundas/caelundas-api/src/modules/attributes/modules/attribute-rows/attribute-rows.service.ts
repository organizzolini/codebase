import { Injectable } from "@nestjs/common";

import { AttributeValueType } from "@codebase/interface/attributes";

import {
  CATEGORY_OPERATORS,
  DISCRETE_VALUE_TYPE,
  DURATION_FLAGS,
  DURATION_KEY,
  EVENT_TIME_ROWS,
  EVENT_TIMES_AFTER_KEY,
  ROW_DEFAULTS,
  SINGLE_VALUED_KEYS,
  STRIP_FLAGS,
} from "./attribute-rows.constants";

import type { AttributeNode } from "../../attributes.types";
import type {
  AttributeRowsOptions,
  EventTimeRow,
} from "./attribute-rows.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";

/**
 * Shapes the attribute index into the rows the attributes query answers: every
 * root, then every attribute, then every value.
 */
@Injectable()
export class AttributeRowsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The fields in menu order, the start and end of each event among them. */
  private listFields({ index }: AttributeRowsOptions): EventTimeRow[] {
    const fields = this.rank(this.toNodes(index, index.roots)).map((node) => ({
      groupingSteps:
        node.key === DURATION_KEY
          ? this.toNodes(index, index.children.get(node.id) ?? []).map(
              ({ key, label }) => ({ name: label, slug: key }),
            )
          : [],
      node,
    }));
    const after = fields.findIndex(
      ({ node }) => node.key === EVENT_TIMES_AFTER_KEY,
    );
    const at = after === -1 ? fields.length : after + 1;

    return [...fields.slice(0, at), ...EVENT_TIME_ROWS, ...fields.slice(at)];
  }

  /** Each attribute's row, ordered among those of its root. */
  private toFieldRows(
    fields: readonly EventTimeRow[],
    { index }: AttributeRowsOptions,
  ): GraphQLData<Attribute>[] {
    const orders = new Map<string, number>();

    return fields.map(({ groupingSteps, node }) => {
      const heading = node.heading ?? "";
      const order = (orders.get(heading) ?? 0) + 1;
      orders.set(heading, order);
      const isTime = EVENT_TIME_ROWS.some(({ node: time }) => time === node);

      const isDuration = node.key === DURATION_KEY;

      return this.toRow(isDuration ? { ...node, ...DURATION_FLAGS } : node, {
        groupingSteps: groupingSteps.length === 0 ? null : groupingSteps,
        isMultivalued: !isTime && !SINGLE_VALUED_KEYS.has(node.key),
        isSelectingDefault: isTime,
        parents: [{ order, slug: heading }],
        section: index.nodes.get(node.id)?.section ?? node.section,
        valueType: isTime
          ? AttributeValueType.DATE
          : AttributeValueType.CATEGORY,
      });
    });
  }

  /** The nodes of the ids, those the index holds. */
  private toNodes(
    index: AttributeRowsOptions["index"],
    ids: readonly string[],
  ): AttributeNode[] {
    return ids.flatMap((id) => index.nodes.get(id) ?? []);
  }

  /** What a node says of itself, and the strips its flags offer it to. */
  private toRow(
    node: AttributeNode,
    facts: Partial<GraphQLData<Attribute>>,
  ): GraphQLData<Attribute> {
    const valueType = facts.valueType ?? null;
    const isFilterable = facts.isFilterable ?? node.isFilterable;
    const flags = {
      ...node,
      isGroupable: facts.isGroupable ?? node.isGroupable,
    };

    return {
      ...ROW_DEFAULTS,
      icon: node.icon,
      isDiscrete: valueType === DISCRETE_VALUE_TYPE,
      isFilterable,
      isGroupable: flags.isGroupable,
      isGroupingDefault: node.isDefaultGroup,
      isSelectable: node.isSelectable,
      isSortable: node.isSortable,
      name: node.label,
      note: node.note ?? "",
      operators:
        valueType === AttributeValueType.CATEGORY && isFilterable
          ? [...CATEGORY_OPERATORS]
          : [],
      slug: node.key,
      strips: STRIP_FLAGS.flatMap(([strip, flag]) =>
        flags[flag] ? [strip] : [],
      ),
      valueType,
      ...facts,
    };
  }

  /** Each value's row, under its attribute, in its attribute's order. */
  private toValueRows(
    fields: readonly EventTimeRow[],
    { counts, index }: AttributeRowsOptions,
  ): GraphQLData<Attribute>[] {
    return fields.flatMap(({ node: field }) =>
      this.toNodes(index, index.children.get(field.id) ?? []).map((value, at) =>
        this.toRow(value, {
          count: counts?.get(value.id) ?? 0,
          // Only an attribute is a level; its values are headings of one.
          isGroupable: false,
          parent: field.key,
          parents: [{ order: at + 1, slug: field.key }],
          section: value.section,
        }),
      ),
    );
  }

  // 🌎 Public Methods

  /** Nodes in their rank; one with no rank follows by name. */
  public rank(nodes: readonly AttributeNode[]): AttributeNode[] {
    return nodes.toSorted(
      (left, right) =>
        (left.rank === 0 ? Infinity : left.rank) -
          (right.rank === 0 ? Infinity : right.rank) ||
        left.name.localeCompare(right.name),
    );
  }

  /** Every root, attribute and value, one row each, in menu order. */
  public toRows(options: AttributeRowsOptions): GraphQLData<Attribute>[] {
    const fields = this.listFields(options);

    return [
      ...this.rank(options.index.headings).map((heading) =>
        this.toRow(heading, {}),
      ),
      ...this.toFieldRows(fields, options),
      ...this.toValueRows(fields, options),
    ];
  }
}
