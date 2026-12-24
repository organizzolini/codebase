import { BadRequestException } from "@nestjs/common";

import { DURATION_SQL } from "./event-filter-sql.constants";

import type { EventFilterRule } from "../../filtering.types";

// 🌎 Public Functions

/** Binds a value to the next placeholder, cast to its type. */
export function bind(
  parameters: unknown[],
  value: unknown,
  type: string,
): string {
  return `$${String(parameters.push(value))}::${type}`;
}

/** Conditions under one combinator, parenthesized when there are several. */
export function join(
  conditions: readonly string[],
  combinator: string,
): string {
  const joined = conditions.join(` ${combinator} `);

  return conditions.length === 1 ? joined : `(${joined})`;
}

/** The condition, or its opposite, which keeps an open edge's missing hour. */
export function negate(condition: string, negated: boolean): string {
  return negated ? `(${condition}) is not true` : condition;
}

/** Whether the operator negates its rule; null for an operator it lacks. */
export function readNegation(
  operator: string,
  names: Readonly<{ negative: string; positive: string }>,
): boolean | null {
  if (operator === names.positive) {
    return false;
  }

  return operator === names.negative ? true : null;
}

/** The event's whole minutes within a duration bucket. */
export function toBucket(
  bucket: Readonly<{ maximum: number; minimum: number }>,
  parameters: unknown[],
): string {
  const minimum = bind(parameters, bucket.minimum, "double precision");
  const maximum = bind(parameters, bucket.maximum, "double precision");

  return `${DURATION_SQL} between ${minimum} and ${maximum}`;
}

/** Why a rule cannot be read, naming it: nothing is left out of a query. */
export function toRefusal(
  { operator, path, values }: EventFilterRule,
  expected: string,
): BadRequestException {
  return new BadRequestException(
    `Bad filter rule "${path.join(".")} ${operator} ${JSON.stringify(values)}": it ${expected}.`,
  );
}

// 🔏 Private Functions
