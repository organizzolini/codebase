import {
  isRelativePeriod,
  toRelativeRange,
} from "../query-bar/components/date-facet/components/date-picker/date-picker.utilities";

import { DATE_FIELD } from "./query-link.constants";

import type { QueryFilterRule, QueryState } from "../query-bar/query-bar.types";

// 🌎 Public Functions

/** Why a comparison holds the wrong number of values, or nothing. */
export function findCountFailure({
  operator,
  values,
}: Readonly<Pick<QueryFilterRule, "operator" | "values">>): string | undefined {
  const count = operator === "BETWEEN" ? 2 : 1;

  return values.length === count
    ? undefined
    : `${operator} takes ${String(count)}.`;
}

/** Why a range's two ends are the wrong way round, or nothing: numbers by size, days in order, an open end either way. */
export function findOrderFailure({
  field,
  operator,
  values,
}: Readonly<QueryFilterRule>): string | undefined {
  const [first = "", last = ""] = values;

  if (operator !== "BETWEEN" || first === "" || last === "") return undefined;

  const isNumeric = !Number.isNaN(Number(first)) && !Number.isNaN(Number(last));
  const isReversed = isNumeric ? Number(first) > Number(last) : first > last;

  return isReversed ? `${field} runs backwards.` : undefined;
}

/** The days a filter holds, a word standing for its period around the reader's day. */
export function readDates(
  filter: readonly QueryFilterRule[] | undefined,
): readonly [string, string] | undefined {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const { field, values } of filter ?? []) {
    const [first, last] = values;

    if (field !== DATE_FIELD || first === undefined) continue;

    if (isRelativePeriod(first)) {
      const { from, to } = toRelativeRange(first, new Date());

      return [from, to];
    }

    if (last !== undefined) return [first, last];
  }

  return undefined;
}

/** A filter's rules but the days: what the strips and the reads take. */
export function readRules(
  filter: readonly QueryFilterRule[] | undefined,
): QueryFilterRule[] {
  const rules: QueryFilterRule[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const rule of filter ?? []) {
    if (rule.field !== DATE_FIELD) rules.push(rule);
  }

  return rules;
}

/** A preset query naming only the attributes there are; none when nothing could meet its rules. */
export function toKnownQuery(
  query: Readonly<Pick<QueryState, "filtering" | "grouping" | "sorting">>,
  known: ReadonlySet<string>,
): Pick<QueryState, "filtering" | "grouping" | "sorting"> | undefined {
  const rules = toKnownRules(query.filtering?.rules ?? [], known);

  if (rules === undefined) return undefined;

  const levels = query.grouping?.levels.filter((level) => known.has(level));
  const sorts = query.sorting?.levels.filter(({ field }) => known.has(field));

  return {
    filtering: { rules },
    grouping: levels?.length ? { levels } : undefined,
    sorting: sorts?.length ? { levels: sorts } : undefined,
  };
}

/** The rules as a link writes them, `negated: false` left out. */
export function toStatedRules<TRule extends QueryFilterRule>(
  rules: readonly TRule[],
): (Omit<TRule, "negated"> & { negated?: true })[] {
  const written: (Omit<TRule, "negated"> & { negated?: true })[] = [];

  for (const { negated, ...rule } of rules) {
    written.push(negated === true ? { ...rule, negated } : rule);
  }

  return written;
}

// 🔏 Private Functions

/** The rules naming only known attributes; none when nothing could meet them. */
function toKnownRules(
  rules: readonly QueryFilterRule[],
  known: ReadonlySet<string>,
): QueryFilterRule[] | undefined {
  const kept: QueryFilterRule[] = [];

  for (const rule of rules) {
    const values: string[] = [];

    for (const value of rule.values) {
      if (known.has(value)) values.push(value);
    }

    if (known.has(rule.field) && values.length > 0) {
      kept.push({ ...rule, values });
    } else if (rule.negated !== true) {
      return undefined;
    }
  }

  return kept;
}
