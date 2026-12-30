import { Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";

import { BODY_KEY, TRAILING_NUMBER_PATTERN } from "../../attributes.constants";

import {
  CATEGORY_OPERATORS,
  COMPARISON_OPERATORS,
  DEFAULT_BODY_KEYS,
  DERIVED_ROOT_KEY,
  DERIVED_ROWS,
  DURATION_FACTS,
  DURATION_FLAGS,
  DURATION_KEY,
  EVENT_TIME_ROWS,
  EVENT_TIMES_AFTER_KEY,
  ROW_DEFAULTS,
  SINGLE_VALUED_KEYS,
  WEEKDAY_VALUES,
} from "./attribute-rows.constants";

import type { AttributeNode } from "../../attributes.types";
import type {
  AttributeRowsOptions,
  DerivedRow,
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
      groupingSteps: [],
      node,
    }));
    const after = fields.findIndex(
      ({ node }) => node.key === EVENT_TIMES_AFTER_KEY,
    );
    const at = after === -1 ? fields.length : after + 1;

    return [...fields.slice(0, at), ...EVENT_TIME_ROWS, ...fields.slice(at)];
  }

  /** The filters read off an event's columns, and weekday's values. */
  private toDerivedRows(
    after: number,
  ): Record<"attributes" | "values", GraphQLData<Attribute>[]> {
    const toDerived = (
      row: DerivedRow,
      parent: string,
      order: number,
    ): GraphQLData<Attribute> => ({
      ...ROW_DEFAULTS,
      ...row,
      isFilterable: true,
      isGroupable: false,
      isGroupingDefault: false,
      isSelectable: false,
      isSortable: false,
      parents: [{ order, slug: parent }],
      section: "Event",
    });

    return {
      attributes: DERIVED_ROWS.map((row, at) =>
        toDerived(row, DERIVED_ROOT_KEY, after + at + 1),
      ),
      values: WEEKDAY_VALUES.map((row, at) =>
        toDerived(row, "weekday", at + 1),
      ),
    };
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

      const facts = {
        parents: [{ order, slug: heading }],
        section: index.nodes.get(node.id)?.section ?? node.section,
      };

      if (isTime) {
        return this.toRow(node, {
          ...facts,
          groupingSteps,
          isMultivalued: false,
          isSelectingDefault: true,
          valueType: AttributeValueType.DATE,
        });
      }

      const isDuration = node.key === DURATION_KEY;

      return this.toRow(isDuration ? { ...node, ...DURATION_FLAGS } : node, {
        ...facts,
        isMultivalued: !SINGLE_VALUED_KEYS.has(node.key),
        operators: this.toOperators(node, index),
        valueType: AttributeValueType.CATEGORY,
        ...(isDuration && DURATION_FACTS),
        ...(node.key === BODY_KEY && this.toRequiredFacts(node, index)),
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

  /**
   * The comparisons a filter on a field takes: its values', and numbers' where
   * a name ends in one or it compares minutes.
   */
  private toOperators(
    node: AttributeNode,
    index: AttributeRowsOptions["index"],
  ): ConditionOperator[] {
    if (!node.isFilterable) return [];

    const named = [node, ...this.toValues(node, index)];
    const isNumbered =
      node.key === DURATION_KEY ||
      named.some(({ name }) => TRAILING_NUMBER_PATTERN.test(name));

    return [...CATEGORY_OPERATORS, ...(isNumbered ? COMPARISON_OPERATORS : [])];
  }

  /**
   * What makes the filter on the bodies required: it starts on the default
   * ones stored, and a database with none of them requires nothing.
   */
  private toRequiredFacts(
    node: AttributeNode,
    index: AttributeRowsOptions["index"],
  ): Partial<GraphQLData<Attribute>> {
    const values = this.toValues(node, index)
      .map(({ key }) => key)
      .filter((key) => DEFAULT_BODY_KEYS.has(key));

    return values.length === 0
      ? {}
      : {
          defaultFilter: { operator: ConditionOperator.IS, values },
          isFilteringRequired: true,
        };
  }

  /** What a node says of itself, over what every row holds. */
  private toRow(
    node: AttributeNode,
    facts: Partial<GraphQLData<Attribute>>,
  ): GraphQLData<Attribute> {
    return {
      ...ROW_DEFAULTS,
      icon: node.icon,
      isFilterable: node.isFilterable,
      isGroupable: node.isGroupable,
      isGroupingDefault: node.isDefaultGroup,
      isSelectable: node.isSelectable,
      isSortable: node.isSortable,
      name: node.label,
      note: node.note ?? "",
      operators: [],
      slug: node.key,
      valueType: null,
      ...facts,
    };
  }

  /** Each value's row, under its attribute, in its attribute's order. */
  private toValueRows(
    fields: readonly EventTimeRow[],
    { counts, index }: AttributeRowsOptions,
  ): GraphQLData<Attribute>[] {
    return fields.flatMap(({ node: field }) =>
      this.toValues(field, index).map((value, at) =>
        // Nor is a value a sort.
        this.toRow(
          { ...value, isSortable: false },
          {
            count: counts?.get(value.id) ?? 0,
            // Only an attribute is a facet; its values are headings of one.
            isGroupable: false,
            parents: [{ order: at + 1, slug: field.key }],
            section: value.section,
          },
        ),
      ),
    );
  }

  // 🌎 Public Methods

  /** The nodes of a field's values, in rank order. */
  private toValues(
    node: AttributeNode,
    index: AttributeRowsOptions["index"],
  ): AttributeNode[] {
    return this.toNodes(index, index.children.get(node.id) ?? []);
  }

  /** Nodes in their rank; one with no rank follows by name. */
  public rank(nodes: readonly AttributeNode[]): AttributeNode[] {
    return nodes.toSorted(
      (left, right) =>
        (left.rank === 0 ? Infinity : left.rank) -
          (right.rank === 0 ? Infinity : right.rank) ||
        left.name.localeCompare(right.name),
    );
  }

  /**
   * Every root, attribute and value, one row each, in menu order. A root only
   * heads its attributes, so nothing is done with one itself.
   */
  public toRows(options: AttributeRowsOptions): GraphQLData<Attribute>[] {
    const fields = this.listFields(options);
    const derived = this.toDerivedRows(fields.length);

    return [
      ...this.rank(options.index.headings).map((heading) =>
        this.toRow(
          {
            ...heading,
            isFilterable: false,
            isSelectable: false,
            isSortable: false,
          },
          { isGroupable: false },
        ),
      ),
      ...this.toFieldRows(fields, options),
      ...derived.attributes,
      ...this.toValueRows(fields, options),
      ...derived.values,
    ];
  }
}
