import { Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import {
  CATEGORY_OPERATORS,
  NUMBER_OPERATORS,
} from "../../../../meanderaw-api.constants";
import { QueryLookupService } from "../query-lookup/query-lookup.service";

import type {
  AttributeCatalog,
  FilterTreeNode,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";

/**
 * Refuses a filter before it is compiled: what it names and compares, and the
 * conditions a required attribute must keep.
 */
@Injectable()
export class MeandersCheckService {
  // 🏗 Dependency Injection

  constructor(private readonly queryLookupService: QueryLookupService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One condition: its attribute, its operator, then its values. */
  private checkCondition(
    { field, operator, values }: NonNullable<FilterTreeNode["condition"]>,
    catalog: AttributeCatalog,
  ): void {
    const attribute = this.queryLookupService.attributeOf(catalog, field);

    // A root's attributes, and a value, are no attribute to compare.
    if (attribute.level !== "attribute" || !attribute.isFilterable) {
      throw this.queryLookupService.badInput(`${field} cannot be filtered by.`);
    }

    const isNumber = attribute.valueType === AttributeValueType.NUMBER;
    const operators = isNumber ? NUMBER_OPERATORS : CATEGORY_OPERATORS;

    if (!operators.includes(operator)) {
      // As the schema names it.
      const name = operator.toUpperCase().replaceAll("-", "_");
      throw this.queryLookupService.badInput(
        `${name} does not apply to ${field}.`,
      );
    }
    if (isNumber) this.checkNumbers(values);
    else this.checkValues(attribute, { catalog, operator, values });
  }

  /** The tree's nodes, the first fault first. */
  private checkNode(node: FilterTreeNode, catalog: AttributeCatalog): void {
    const parts = node.and ?? node.or ?? (node.not ? [node.not] : undefined);

    if (parts) {
      for (const part of parts) this.checkNode(part, catalog);
    } else if (node.condition) {
      this.checkCondition(node.condition, catalog);
    } else {
      throw this.queryLookupService.badInput(
        "A filter node sets none of and, or, not or condition.",
      );
    }
  }

  /** Numbers, an empty one being a range's open side. */
  private checkNumbers(values: readonly string[]): void {
    for (const value of values) {
      if (value === "") continue;
      const isDecimal = /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/u.test(value);
      if (!isDecimal || !Number.isFinite(Number(value))) {
        throw this.queryLookupService.badInput(`${value} is not a number.`);
      }
    }
  }

  /** A category's values, and for `IS`, `other`. */
  private checkValues(
    { id, slug }: NamedAttribute,
    {
      catalog,
      operator,
      values,
    }: {
      catalog: AttributeCatalog;
      operator: ConditionOperator;
      values: readonly string[];
    },
  ): void {
    for (const value of values) {
      if (value === QUERY_SQL_OTHER) {
        if (operator === ConditionOperator.IS) continue;
        throw this.queryLookupService.badInput(
          `${value} is not a value of ${slug}.`,
        );
      }

      const picked = this.queryLookupService.attributeOf(
        catalog,
        value,
        "value",
      );

      if (picked.parentId !== id) {
        throw this.queryLookupService.badInput(
          `${value} is not a value of ${slug}.`,
        );
      }
      if (!picked.isFilterable) {
        throw this.queryLookupService.badInput(
          `${value} cannot be filtered by.`,
        );
      }
    }
  }

  /** The tree's conditions, in the order written. */
  private conditionsOf(
    node: FilterTreeNode,
  ): NonNullable<FilterTreeNode["condition"]>[] {
    const { condition, not } = node;
    const children = node.and ?? node.or ?? (not ? [not] : []);

    return [
      ...(condition ? [condition] : []),
      ...children.flatMap((child) => this.conditionsOf(child)),
    ];
  }

  /**
   * Whether every way of meeting the node has a condition on the attribute,
   * including or excluding: under `not`, `and` and `or` swap.
   */
  private isKept(
    node: FilterTreeNode,
    required: NamedAttribute,
    isExcluded = false,
  ): boolean {
    if (node.condition) return node.condition.field === required.slug;
    if (node.not) return this.isKept(node.not, required, !isExcluded);

    const children = [...(node.and ?? []), ...(node.or ?? [])];
    const keeps = (child: FilterTreeNode): boolean =>
      this.isKept(child, required, isExcluded);

    return Boolean(node.and) === isExcluded
      ? children.every((child) => keeps(child))
      : children.some((child) => keeps(child));
  }

  // 🌎 Public Methods

  /**
   * Refuses the filter, which alone meets required attributes.
   * @throws NOT_FOUND or BAD_USER_INPUT.
   */
  public check(
    root: FilterTreeNode | undefined,
    catalog: AttributeCatalog,
  ): void {
    if (root) this.checkNode(root, catalog);

    for (const required of catalog.required) {
      if (!root || !this.isKept(root, required)) {
        throw this.queryLookupService.badInput(
          `A query must filter by ${required.slug}: a condition on it, including or excluding values, can be changed but not removed.`,
        );
      }
    }
  }

  /** Every slug the tree names, attributes and values. */
  public slugsOf(node: FilterTreeNode): string[] {
    return this.conditionsOf(node).flatMap(({ field, values }) => [
      field,
      ...values,
    ]);
  }
}
