import { z } from "zod";

import type {
  FilterNodeValue,
  FilterTreeLimits,
  RawFilterNode,
} from "./query-inputs.types";

// 🌎 Public Functions

/** How many of a filter node's keys it sets. */
export function countSetKeys(node: FilterNodeValue): number {
  return [node.and, node.or, node.not, node.condition].filter((value) =>
    isSet(value),
  ).length;
}

/** Why a BETWEEN's start and end are refused; an empty side is open. */
export function findBetweenProblem(
  values: readonly string[],
): string | undefined {
  if (values.length !== 2) return "BETWEEN takes a start and an end.";

  const sides = values.filter((value) => value !== "");

  if (sides.length === 0) return "BETWEEN needs a start, an end, or both.";

  const isDays = sides.every((side) => z.iso.date().safeParse(side).success);
  const bounds = sides.map((side) =>
    isDays ? Date.parse(side) : readNumber(side),
  );

  if (!bounds.every((bound) => Number.isFinite(bound))) {
    return "BETWEEN's values must be all numbers or all calendar days.";
  }

  const [start = 0, end = start] = bounds;

  return start > end ? "BETWEEN's start must not be after its end." : undefined;
}

/** Why a number comparison's values are refused. */
export function findNumberProblem(
  values: readonly string[],
): string | undefined {
  const [value = ""] = values;

  return values.length === 1 && Number.isFinite(readNumber(value))
    ? undefined
    : "A number comparison takes one number.";
}

/** Why values are refused: blank ones, or none unless optional. */
export function findTextProblem(
  values: readonly string[],
  { isOptional }: { isOptional: boolean },
): string | undefined {
  if (!isOptional && values.length === 0) return "A condition needs a value.";

  return values.some((value) => value.trim() === "")
    ? "A condition's values must not be blank."
    : undefined;
}

/** Whether a value is present, neither null nor undefined. */
export function isSet<T>(value: T): value is NonNullable<T> {
  return value !== null && value !== undefined;
}

/**
 * Whether a raw filter tree stays within both limits, walked without recursion.
 */
export function isWithinFilterTreeLimits(
  root: unknown,
  limits: FilterTreeLimits,
): boolean {
  const pending: { depth: number; node: unknown }[] = [
    { depth: 1, node: root },
  ];
  let discovered = 1;
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    discovered += countValues(next.node, limits.rangeOperator);
    if (discovered > limits.nodes) return false;
    for (const child of childrenOf(next.node)) {
      discovered += 1;
      if (next.depth + 1 > limits.depth || discovered > limits.nodes) {
        return false;
      }
      pending.push({ depth: next.depth + 1, node: child });
    }
  }

  return true;
}

/** A plain decimal, or the exponent form `String(number)` writes, else NaN. */
export function readNumber(value: string): number {
  return /^-?\d+(?:\.\d+)?(?:e[+-]\d+)?$/u.test(value)
    ? Number(value)
    : Number.NaN;
}

/** The root of a raw `filtering` input, or undefined when it has none. */
export function readRoot(filtering: unknown): unknown {
  return isRecord(filtering) ? filtering.root : undefined;
}

// 🔏 Private Functions

/** The children a raw filter node holds: its and, its or and its not. */
function* childrenOf(node: unknown): Generator {
  if (!isRecord(node)) return;
  if (isList(node.and)) yield* node.and;
  if (isList(node.or)) yield* node.or;
  if (isRecord(node.not)) yield node.not;
}

/**
 * The nodes a raw condition's values add; a range's two bounds add none.
 */
function countValues(node: unknown, rangeOperator: string): number {
  if (!isRecord(node) || !isRecord(node.condition)) return 0;

  const { operator, values } = node.condition;

  if (!isList(values)) return 0;

  return operator === rangeOperator && values.length <= 2 ? 0 : values.length;
}

/** Whether a value is a list. */
function isList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

/** Whether a value is a non-null object, read as a raw filter node. */
function isRecord(value: unknown): value is RawFilterNode {
  return typeof value === "object" && value !== null;
}
