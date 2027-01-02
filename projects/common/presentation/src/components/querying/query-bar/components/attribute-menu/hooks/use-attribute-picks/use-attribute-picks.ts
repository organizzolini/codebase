import { VALUE_OPTIONAL_OPERATORS } from "../../../../../query-link/components/query-language/query-language.constants";
import { PICKING_OPERATORS } from "../../../../query-bar.constants";

import type {
  QueryFilterRule,
  QuerySortFacet,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type {
  AttributeChange,
  AttributeIndex,
  AttributeJoin,
  AttributePick,
  AttributeStrip,
  FacetStrip,
} from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "./use-attribute-picks.types";

// 🧩 Hook

/**
 * Reads what the query picks, and writes ticks and typed rules, keeping required filters.
 */
export function useAttributePicks(): UseAttributePicksResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    keepRequired,
    pickedSlugs,
    toFacets,
    toggleFilter,
    toPlaces,
    toWrittenQuery,
  };
}

// 🔏 Private Functions

/** Changed rules with any required filter they lost put back, else `previous`. */
function keepRequired(
  next: readonly QueryFilterRule[],
  previous: readonly QueryFilterRule[],
  required: ReadonlySet<QueryFilterRule>,
): readonly QueryFilterRule[] {
  if (required.size === 0) return next;

  const kept = [...next];
  const met = new Set<string>();

  // A required filter is met by any finished rule of it with no alternative.
  for (const { either, field, operator, values } of next) {
    const isUnfinished =
      !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

    if (either === undefined && !isUnfinished) met.add(field);
  }

  for (const [index, rule] of previous.entries()) {
    if (required.has(rule) && !met.has(rule.field)) {
      met.add(rule.field);
      kept.splice(index, 0, rule);
    }
  }

  let isSame = kept.length === previous.length;

  for (const [index, rule] of kept.entries()) {
    isSame &&= rule === previous[index];
  }

  return isSame ? previous : kept;
}

/**
 * What the query ticks: values in Filter, from the filter named or from those
 * that must all match; attributes in the others.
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

  for (const { field } of toFacets(query, strip)) {
    for (const slug of toMembers(index, strip, field)) picked.add(slug);
  }

  return picked;
}

/** What each rule of picked values ticks, and the rules that must stay. */
function readRules(
  index: AttributeIndex,
  rules: readonly QueryFilterRule[],
): {
  required: ReadonlySet<QueryFilterRule>;
  ticks: ReadonlyMap<QueryFilterRule, readonly string[]>;
} {
  const { attributes, covered, inputs } = index;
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

    // Any value holds those it names not.
    const found =
      operator === "ANY"
        ? (covered.filter.get(field)?.length ?? 0) - held.length
        : held.length;

    // A typed attribute's filter picks only where all it names are its values:
    // else it ticks nothing, so no tick edits it.
    if (inputs.has(field) && (found === 0 || found < named.size)) continue;

    ticks.set(rule, held);
  }

  return { required, ticks };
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

/** A query's grouping, selection or sorting facets, shaped alike. */
function toFacets(
  { grouping, selecting, sorting }: QueryState,
  strip: FacetStrip,
): readonly QuerySortFacet[] {
  if (strip === "sort") return sorting?.facets ?? [];

  const facets: QuerySortFacet[] = [];
  const fields = strip === "select" ? selecting?.attributes : grouping?.facets;

  for (const field of fields ?? []) {
    facets.push({ field, order: "ASCENDING" });
  }

  return facets;
}

/**
 * Ticks or clears a box in Filter. Gives the query itself when nothing may
 * change.
 */
function toggleFilter(
  index: AttributeIndex,
  query: QueryState,
  { either, path }: Readonly<AttributePick>,
): QueryState {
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

/** The attributes a facet stands for: a root's, a step's, else itself, as in Select. */
function toMembers(
  { covered, steps }: AttributeIndex,
  strip: AttributeStrip,
  facet: string,
): readonly string[] {
  if (strip === "select") return [facet];

  const slug = steps.get(facet) ?? facet;

  return covered[strip].get(slug) ?? [slug];
}

/** Where each picked attribute, and each facet itself, comes in the order. */
function toPlaces(
  index: AttributeIndex,
  query: QueryState,
  strip: AttributeStrip,
): ReadonlyMap<string, number> {
  const places = new Map<string, number>();

  if (strip === "filter") return places;

  for (const [position, { field }] of toFacets(query, strip).entries()) {
    for (const slug of [field, ...toMembers(index, strip, field)]) {
      places.set(slug, position + 1);
    }
  }

  return places;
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

/**
 * The query with an attribute's rule replaced, added or, with none, removed. A
 * required filter is never removed.
 */
function toWrittenQuery(
  query: QueryState,
  {
    isRequired,
    next,
    rule,
  }: {
    isRequired: boolean;
    next: QueryFilterRule | undefined;
    rule: QueryFilterRule | undefined;
  },
): QueryState {
  // Nothing to write, and nothing to remove: any value stands until replaced.
  if (next === undefined && (!rule || rule.operator === "ANY")) return query;

  const rules = query.filtering?.rules ?? [];
  const written = [...rules];
  const at = rule === undefined ? -1 : rules.indexOf(rule);

  written.splice(
    at === -1 ? rules.length : at,
    at === -1 ? 0 : 1,
    ...(next === undefined ? [] : [next]),
  );

  const kept = keepRequired(
    written,
    rules,
    new Set(isRequired && rule !== undefined ? [rule] : []),
  );

  return kept === rules ? query : { ...query, filtering: { rules: kept } };
}
