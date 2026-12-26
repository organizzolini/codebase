import { BadRequestException, Injectable } from "@nestjs/common";

import type { EventFilterRule } from "../../../../filtering.types";

/**
 * Builds the pieces every compiled rule shares: bound values, joined or negated
 * conditions, and the refusal of a rule it cannot read.
 */
@Injectable()
export class EventFilterConditionsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Binds a value to the next placeholder, cast to its type. */
  public bind(parameters: unknown[], value: unknown, type: string): string {
    return `$${String(parameters.push(value))}::${type}`;
  }

  /** Conditions under one combinator, parenthesized when there are several. */
  public join(conditions: readonly string[], combinator: string): string {
    const joined = conditions.join(` ${combinator} `);

    return conditions.length === 1 ? joined : `(${joined})`;
  }

  /** The condition, or its opposite, which keeps an open edge's missing hour. */
  public negate(condition: string, negated: boolean): string {
    return negated ? `(${condition}) is not true` : condition;
  }

  /** Whether the operator negates its rule; null for an operator it lacks. */
  public readNegation(
    operator: string,
    names: Readonly<{ negative: string; positive: string }>,
  ): boolean | null {
    if (operator === names.positive) {
      return false;
    }

    return operator === names.negative ? true : null;
  }

  /** Why a rule cannot be read, naming it: nothing is left out of a query. */
  public toRefusal(
    { operator, path, values }: EventFilterRule,
    expected: string,
  ): BadRequestException {
    return new BadRequestException(
      `Bad filter rule "${path.join(".")} ${operator} ${JSON.stringify(values)}": it ${expected}.`,
    );
  }
}
