import { PICKING_OPERATORS } from "../../../../query-bar.constants";
import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributeStrip,
} from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "./use-attribute-picks.types";

// 🧩 Hook

/**
 * DOC:use-attribute-picks
 */
export function useAttributePicks(): UseAttributePicksResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { pickedSlugs, toLevels, toPlaces, readRules };
}

// 🔏 Private Functions

/**
 * What the query ticks: values in Filter, from the filter named or from those
 * that must all match; attributes in Group and Sort.
 */
function pickedSlugs(
  index: AttributeIndex,
  query: QueryState,
  { either, strip }: { either?: string | undefined; strip: AttributeStrip },
): ReadonlySet<string> {
  const picked = new Set<string>();

  if (strip === "filter") {
    const rules = query.filtering?.rules ?? [];

    for (const [rule, ticks] of readRules(index, rules).ticks) {
      for (const slug of rule.either === either ? ticks : []) picked.add(slug);
    }

    return picked;
  }

  for (const { field } of toLevels(query, strip)) {
    for (const slug of toMembers(index, strip, field)) picked.add(slug);
  }

  return picked;
}

/** A query's grouping or sorting levels, shaped alike. */
function toLevels(
  { grouping, sorting }: QueryState,
  strip: "group" | "sort",
): readonly QuerySortLevel[] {
  if (strip === "sort") return sorting?.levels ?? [];

  const levels: QuerySortLevel[] = [];

  for (const field of grouping?.levels ?? []) {
    levels.push({ field, order: "ASCENDING" });
  }

  return levels;
}

/** Where each picked attribute, and each level itself, comes in the order. */
function toPlaces(
  index: AttributeIndex,
  query: QueryState,
  strip: AttributeStrip,
): ReadonlyMap<string, number> {
  const places = new Map<string, number>();

  if (strip === "filter") return places;

  for (const [position, { field }] of toLevels(query, strip).entries()) {
    for (const slug of [field, ...toMembers(index, strip, field)]) {
      places.set(slug, position + 1);
    }
  }

  return places;
}

/** What each rule ticks, and the rules that must stay. */
function readRules(
  { attributes, covered }: AttributeIndex,
  rules: readonly QueryFilterRule[],
): {
  required: ReadonlySet<QueryFilterRule>;
  ticks: ReadonlyMap<QueryFilterRule, readonly string[]>;
} {
  const required = new Set<QueryFilterRule>();
  const ticks = new Map<QueryFilterRule, readonly string[]>();

  for (const rule of rules) {
    const { either, field, operator, values } = rule;
    const isKept = attributes.get(field)?.isFilteringRequired === true;

    if (either === undefined && isKept) required.add(rule);

    if (!PICKING_OPERATORS.has(operator)) continue;

    const named = new Set(values);
    const held: string[] = [];

    for (const slug of covered.filter.get(field) ?? []) {
      if (named.has(slug) !== (operator === "ANY")) held.push(slug);
    }

    ticks.set(rule, held);
  }

  return { required, ticks };
}

/** The attributes a level stands for: a root's, a step's, else itself. */
function toMembers(
  { covered, steps }: AttributeIndex,
  strip: AttributeStrip,
  level: string,
): readonly string[] {
  const slug = steps.get(level) ?? level;

  return covered[strip].get(slug) ?? [slug];
}
