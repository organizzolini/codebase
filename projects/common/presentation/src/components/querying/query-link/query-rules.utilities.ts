import {
  isRelativePeriod,
  toRelativeRange,
} from "../query-bar/components/date-facet/components/date-picker/date-picker.utilities";

import {
  DATE_FIELD,
  VALUE_OPTIONAL_OPERATORS,
} from "./components/query-language/query-language.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "./components/query-language/query-language.types";
import type { RequiredFilter } from "./query-link.types";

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

/**
 * Whether a rule meets a required filter: on its attribute, no alternative, finished.
 */
export function isRequiredRule(
  rule: QueryFilterRule,
  attributes: readonly RequiredFilter[],
): boolean {
  const { either, field, operator, values } = rule;
  const isUnfinished =
    !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

  if (either !== undefined || isUnfinished) return false;

  // Loops rather than callbacks keep these call stacks shallow.
  for (const { isFilteringRequired, slug } of attributes) {
    if (slug === field && isFilteringRequired) return true;
  }

  return false;
}

/** The rules a reader chose: all but a required filter's still on its default. */
export function listChosenRules(
  rules: readonly QueryFilterRule[],
  attributes: readonly RequiredFilter[],
): QueryFilterRule[] {
  const defaults = new Set<string>();
  const chosen: QueryFilterRule[] = [];

  for (const { defaultFilter, isFilteringRequired, slug } of attributes) {
    if (isFilteringRequired && defaultFilter) {
      defaults.add(toRuleKey({ field: slug, ...defaultFilter }));
    }
  }

  for (const rule of rules) {
    if (!defaults.has(toRuleKey(rule))) chosen.push(rule);
  }

  return chosen;
}

/** The default of each required filter these rules lack. */
export function listMissingRules(
  rules: readonly QueryFilterRule[],
  attributes: readonly RequiredFilter[],
): QueryFilterRule[] {
  const met = new Set<string>();
  const missing: QueryFilterRule[] = [];

  for (const rule of rules) {
    if (isRequiredRule(rule, attributes)) met.add(rule.field);
  }

  for (const { defaultFilter, isFilteringRequired, slug } of attributes) {
    if (isFilteringRequired && defaultFilter && !met.has(slug)) {
      missing.push({ field: slug, ...defaultFilter });
    }
  }

  return missing;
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

  const facets = query.grouping?.facets.filter((facet) => known.has(facet));
  const sorts = query.sorting?.facets.filter(({ field }) => known.has(field));

  return {
    filtering: { rules },
    grouping: facets?.length ? { facets } : undefined,
    sorting: sorts?.length ? { facets: sorts } : undefined,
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

/** What a rule asks, as one key. */
function toRuleKey({
  either,
  field,
  negated,
  operator,
  values,
}: QueryFilterRule): string {
  return JSON.stringify([field, operator, values, negated === true, either]);
}
