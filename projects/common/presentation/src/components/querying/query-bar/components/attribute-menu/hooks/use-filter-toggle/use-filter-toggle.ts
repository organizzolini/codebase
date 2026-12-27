import { useMemo } from "react";

import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useAttributePicks } from "../use-attribute-picks/use-attribute-picks";

import type { UseQuerySlicesResult } from "../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import type {
  AttributeChange,
  AttributeIndex,
  AttributeJoin,
  AttributePick,
} from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "../use-attribute-picks/use-attribute-picks.types";
import type { UseFilterToggleResult } from "./use-filter-toggle.types";

// 🧩 Hook

/**
 * Ticks and clears a filter's values in the query.
 */
export function useFilterToggle(): UseFilterToggleResult {
  // 🪝 Hooks
  const { readRules } = useAttributePicks();
  const { keepRequired } = useQuerySlices();

  // 🏗 Setup

  // 💪 Handlers
  const toggleFilter = useMemo(
    () => makeToggleFilter(keepRequired, readRules),
    [keepRequired, readRules],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toggleFilter };
}

// 🔏 Private Functions

/**
 * Ticks or clears a box in Filter. Gives the query itself when nothing may
 * change.
 */
function makeToggleFilter(
  keepRequired: UseQuerySlicesResult["keepRequired"],
  readRules: UseAttributePicksResult["readRules"],
): (
  index: AttributeIndex,
  query: QueryState,
  { either, path }: Readonly<AttributePick>,
) => QueryState {
  return (
    index: AttributeIndex,
    query: QueryState,
    { either, path }: Readonly<AttributePick>,
  ): QueryState => {
    const rules = query.filtering?.rules ?? [];
    const { required, ticks } = readRules(index, rules);
    const change = toChange(index, { either, path, ticks });

    if (change === undefined) return query;

    let changed: QueryFilterRule[];

    if (change.isOn) {
      changed = toClearedRules(index, rules, change);
    } else {
      const admitted = toTickedRules(index, rules, change);
      const join = toJoin(admitted, readRules(index, admitted).ticks, change);
      changed = join ? toJoinedRules(index, admitted, join) : admitted;
    }

    const next = keepRequired(changed, rules, required);

    return next === rules ? query : { ...query, filtering: { rules: next } };
  };
}

/** A filter tick's targets, box and absorbed filters; undefined if fixed. */
function toChange(
  { attributes, children, covered }: AttributeIndex,
  { either, path, ticks }: Pick<AttributeChange, "either" | "path" | "ticks">,
): AttributeChange | undefined {
  const [root = "", ...rest] = path;
  const held = covered.filter.get(path.at(-1) ?? "");

  for (const slug of path) {
    if (attributes.get(slug)?.isDisabled === true) return undefined;
  }

  if (held === undefined) return undefined;

  const open = new Set(held);

  for (const [rule, slugs] of ticks) {
    for (const slug of rule.either === either ? slugs : []) {
      open.delete(slug);
    }
  }

  const absorbed = new Set<string>();

  for (const { slug } of rest.length === 0 ? (children.get(root) ?? []) : []) {
    if (covered.filter.has(slug)) absorbed.add(slug);
  }

  const isOn = open.size === 0;
  const targets = new Set(held);

  return { absorbed, either, isOn, path, targets, ticks };
}

/** The rules with values cleared: exceptions to any value, else removals. */
function toClearedRules(
  { covered }: AttributeIndex,
  rules: readonly QueryFilterRule[],
  { either, targets, ticks }: AttributeChange,
): QueryFilterRule[] {
  const next: QueryFilterRule[] = [];

  for (const rule of rules) {
    const held = (rule.either === either && ticks.get(rule)) || [];
    const hits = new Set<string>();

    for (const slug of held) {
      if (targets.has(slug)) hits.add(slug);
    }

    if (hits.size === 0) {
      next.push(rule);
    } else {
      const written = new Set<string>();
      // Exceptions read in menu order, whatever order they were cleared in.
      const ordered =
        rule.operator === "ANY" ? (covered.filter.get(rule.field) ?? []) : [];

      for (const slug of [...ordered, ...rule.values]) {
        const isKept =
          rule.operator === "ANY"
            ? hits.has(slug) || rule.values.includes(slug)
            : !hits.has(slug);

        if (isKept) written.add(slug);
      }

      if (
        rule.operator === "ANY" ? hits.size < held.length : written.size > 0
      ) {
        next.push({ ...rule, values: [...written] });
      }
    }
  }

  return next;
}

/**
 * Where any value not yet ticked goes: the first listing filter on the path,
 * else the end. Undefined when nothing is left to tick.
 */
function toJoin(
  rules: readonly QueryFilterRule[],
  ticks: ReadonlyMap<QueryFilterRule, readonly string[]>,
  { either, path, targets }: AttributeChange,
): AttributeJoin | undefined {
  const [root = "", attribute = root] = path;
  const missing = new Set(targets);
  let at: number | undefined;

  for (const [position, rule] of rules.entries()) {
    const { field, operator } = rule;
    const isOwn = rule.either === either && ticks.has(rule);

    for (const slug of isOwn ? (ticks.get(rule) ?? []) : []) {
      missing.delete(slug);
    }

    const isListing = operator === "IS" || operator === "ALL_OF";

    if (isOwn && isListing && (field === root || field === attribute)) {
      at ??= position;
    }
  }

  return missing.size === 0
    ? undefined
    : { at: at ?? rules.length, either, field: attribute, targets };
}

/**
 * The values join a filter. Listing every value reads as any value, but of a
 * typed attribute, whose any value is its inputs'.
 */
function toJoinedRules(
  { covered, inputs }: AttributeIndex,
  rules: readonly QueryFilterRule[],
  { at, either, field, targets }: AttributeJoin,
): QueryFilterRule[] {
  const target: QueryFilterRule = rules[at] ?? {
    ...(either === undefined ? {} : { either }),
    field,
    operator: "IS",
    values: [],
  };
  // All of them, so a whole attribute reads whole where values are shared.
  const values = [...new Set([...target.values, ...targets])];
  let isEvery = target.operator === "IS" && !inputs.has(target.field);

  for (const slug of covered.filter.get(target.field) ?? []) {
    isEvery &&= values.includes(slug);
  }

  const next = [...rules];
  next[at] = isEvery
    ? { ...target, operator: "ANY", values: [] }
    : { ...target, values };

  return next;
}

/**
 * The rules once some values are ticked: exceptions to them go, and a ticked
 * root takes the place of its attributes' filters.
 */
function toTickedRules(
  { attributes }: AttributeIndex,
  rules: readonly QueryFilterRule[],
  { absorbed, either, targets, ticks }: AttributeChange,
): QueryFilterRule[] {
  const next: QueryFilterRule[] = [];

  for (const rule of rules) {
    const { field, negated, operator, values } = rule;
    const isOwn = rule.either === either && ticks.has(rule);
    const isAbsorbed = isOwn && absorbed.has(field);
    // A required filter cannot go, so it widens to what the root ticks.
    const isRequired =
      either === undefined &&
      attributes.get(field)?.isFilteringRequired === true;

    if (isAbsorbed && !isRequired) continue;

    if (isAbsorbed && operator === "IS" && negated !== true) {
      next.push({ ...rule, operator: "ANY", values: [] });
    } else if (isOwn && operator === "ANY") {
      const excluded: string[] = [];

      for (const slug of values) {
        if (!targets.has(slug)) excluded.push(slug);
      }

      const isSame = excluded.length === values.length;
      next.push(isSame ? rule : { ...rule, values: excluded });
    } else {
      next.push(rule);
    }
  }

  return next;
}
