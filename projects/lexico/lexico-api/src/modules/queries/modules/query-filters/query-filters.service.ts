import { Inject, Injectable } from "@nestjs/common";

import { ConditionOperator, readNumber } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { QUERY_SQL_OTHER, type QuerySqlNode } from "@codebase/persistence";

import { QueryErrorsService } from "../query-errors/query-errors.service";

import type {
  QueryAttribute,
  QueryCondition,
  QueryFiltering,
} from "../../queries.types";
import type { FilterKeeper } from "./query-filters.types";

/**
 * Reads a filter tree against the attributes it may name.
 */
@Injectable()
export class QueryFiltersService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(QueryErrorsService)
    private readonly queryErrorsService: QueryErrorsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses a value that is not a finite number. */
  private checkNumbers(values: readonly string[]): void {
    const refused = values.find((value) => !Number.isFinite(readNumber(value)));

    if (refused !== undefined)
      throw this.queryErrorsService.badInput(`${refused} is not a number.`);
  }

  /** A checked condition without blank values, or nothing for only blanks. */
  private readCondition(
    { field, operator, values }: QueryCondition,
    attributes: readonly QueryAttribute[],
  ): QueryCondition | undefined {
    const attribute = attributes.find(({ slug }) => slug === field);

    if (!attribute) throw this.queryErrorsService.notFound("attribute", field);
    if (!attribute.operators.includes(operator)) {
      throw this.queryErrorsService.badInput(
        `${operator} does not apply to ${field}.`,
      );
    }

    const given = values.filter((value) => value.trim() !== "");
    if (given.length === 0 && operator !== ConditionOperator.ANY)
      return undefined;

    this.checkValues({ field, operator, values: given }, attributes);
    if (attribute.valueType === AttributeValueType.NUMBER)
      this.checkNumbers(given);

    // A range's blank side is open.
    return {
      field,
      operator,
      values: operator === ConditionOperator.BETWEEN ? values : given,
    };
  }

  /** The tree without its blanks, or nothing when only blanks are left. */
  private readNode(
    { and, condition, not, or }: QueryFiltering["root"],
    context: {
      attributes: readonly QueryAttribute[];
      isKept: FilterKeeper;
    },
    isAlternative: boolean,
  ): QuerySqlNode | undefined {
    const children = and ?? or;

    if (children) {
      const read = children.flatMap(
        (child) =>
          this.readNode(child, context, isAlternative || Boolean(or)) ?? [],
      );
      if (read.length === 0) return undefined;

      return and ? { and: read } : { or: read };
    }
    if (not) {
      const read = this.readNode(not, context, false);

      return read && { not: read };
    }
    if (condition) {
      const read = this.readCondition(condition, context.attributes);

      return read && context.isKept(read, isAlternative)
        ? { condition: read }
        : undefined;
    }

    throw this.queryErrorsService.badInput(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  // 🌎 Public Methods

  /** Refuses a value its attribute does not list, unless it lists none. */
  public checkValues(
    { field, operator, values }: QueryCondition,
    attributes: readonly QueryAttribute[],
  ): void {
    const listed = attributes.filter(({ parents }) =>
      parents.some(({ slug }) => slug === field),
    );

    // Postgres text cannot hold one; a listed value never does.
    if (listed.length === 0 && values.some((value) => value.includes("\0"))) {
      throw this.queryErrorsService.badInput(
        "A filter value holds a null character.",
      );
    }
    for (const value of values) {
      // `any` excepts values, never `other`, the lack of one.
      const isValue =
        value === QUERY_SQL_OTHER
          ? operator !== ConditionOperator.ANY
          : listed.length === 0 || listed.some(({ slug }) => slug === value);

      if (!isValue) {
        throw this.queryErrorsService.refusalOf(
          value,
          `${value} is not a value of ${field}.`,
          {
            attributes,
            missing: this.queryErrorsService.notFound(
              "group or filter",
              `${field}/${value}`,
            ),
          },
        );
      }
    }
  }

  /**
   * The tree checked, without its blanks and what `isKept` drops.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public read(
    filtering: QueryFiltering | undefined,
    attributes: readonly QueryAttribute[],
    isKept: FilterKeeper = () => true,
  ): QuerySqlNode | undefined {
    return (
      filtering && this.readNode(filtering.root, { attributes, isKept }, false)
    );
  }
}
