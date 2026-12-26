import { keepRequired } from "../../../query-link/query-link.utilities";
import { PICKING_OPERATORS } from "../../query-bar.constants";

import { boxState } from "./components/attribute-index/attribute-index.utilities";

import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../query-bar.types";
import type {
  AttributeChange,
  AttributeIndex,
  AttributeJoin,
  AttributeLevel,
  AttributePick,
  AttributeStrip,
} from "./attribute-menu.types";

// 🌎 Public Functions

/**
 * What the query ticks: values in Filter, from the filter named or from those
 * that must all match; attributes in Group and Sort.
 */
export function pickedSlugs(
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

/**
 * Ticks or clears a box in Filter. Gives the query itself when nothing may
 * change.
 */
export function toggleFilter(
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
 * Ticks or clears a box in Group or Sort. Gives the query itself when nothing
 * may change.
 */
export function toggleLevel(
  index: AttributeIndex,
  query: QueryState,
  { path, strip }: { path: readonly string[]; strip: "group" | "sort" },
): QueryState {
  const slug = path.at(-1) ?? "";
  const covered = index.covered[strip].get(slug);
  const { isDisabled, levels, picked } = toLevelMembers(index, {
    levels: toLevels(query, strip),
    path,
    strip,
  });

  if (covered === undefined || isDisabled) return query;

  const isOn = boxState(covered, picked) === "on";
  // In Group, an attribute with sizes is picked as its first.
  const step = index.attributes.get(slug)?.groupingSteps?.[0];
  const added = strip === "group" && step ? step.slug : slug;
  const next = toRemainingLevels(levels, {
    added: isOn ? undefined : added,
    removed: toRemovable(index, covered, { isOn, slug, strip }),
  });

  if (next === undefined) return query;

  if (strip === "sort") {
    const sorting = next.length === 0 ? undefined : { levels: next };

    return { ...query, sorting };
  }

  const grouped = Array.from(next, ({ field }) => field);
  const grouping = grouped.length === 0 ? undefined : { levels: grouped };

  return { ...query, grouping };
}

/** A query's grouping or sorting levels, shaped alike. */
export function toLevels(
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
export function toPlaces(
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

// 🔏 Private Functions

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

/** Each level's attributes, all that are picked, and a disabled path. */
function toLevelMembers(
  { attributes, covered, steps }: AttributeIndex,
  {
    levels,
    path,
    strip,
  }: {
    levels: readonly QuerySortLevel[];
    path: readonly string[];
    strip: "group" | "sort";
  },
): {
  isDisabled: boolean;
  levels: AttributeLevel[];
  picked: ReadonlySet<string>;
} {
  const found: AttributeLevel[] = [];
  const picked = new Set<string>();
  let isDisabled = false;

  for (const step of path) {
    isDisabled ||= attributes.get(step)?.isDisabled === true;
  }

  for (const level of levels) {
    const slug = steps.get(level.field) ?? level.field;
    const members: { field: string; slug: string }[] = [];

    for (const member of covered[strip].get(slug) ?? [slug]) {
      const step = attributes.get(member)?.groupingSteps?.[0];
      const field = strip === "group" && step ? step.slug : member;
      members.push({ field, slug: member });
      picked.add(member);
    }

    found.push({ level, members });
  }

  return { isDisabled, levels: found, picked };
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

/**
 * The levels without some attributes, splitting any root holding one.
 * An addition takes the first place emptied. Undefined when nothing changes.
 */
function toRemainingLevels(
  levels: readonly AttributeLevel[],
  {
    added,
    removed,
  }: { added: string | undefined; removed: ReadonlySet<string> },
): QuerySortLevel[] | undefined {
  const remaining = new Map<string, QuerySortLevel>();
  let at: number | undefined;

  for (const { level, members } of levels) {
    const rest: QuerySortLevel[] = [];

    for (const { field, slug } of members) {
      if (!removed.has(slug)) rest.push({ ...level, field });
    }

    const isSplit = rest.length < members.length;

    if (isSplit) at ??= remaining.size;

    for (const entry of isSplit ? rest : [level]) {
      if (!remaining.has(entry.field)) remaining.set(entry.field, entry);
    }
  }

  const next = [...remaining.values()];

  if (added === undefined) return at === undefined ? undefined : next;

  next.splice(at ?? next.length, 0, { field: added, order: "ASCENDING" });

  return next;
}

/**
 * The attributes a change takes: never a required grouping, and for a sort added
 * those of its set and the standing default.
 */
function toRemovable(
  { attributes }: AttributeIndex,
  covered: readonly string[],
  {
    isOn,
    slug: picked,
    strip,
  }: { isOn: boolean; slug: string; strip: "group" | "sort" },
): ReadonlySet<string> {
  const removable = new Set<string>();

  for (const slug of covered) {
    const isKept =
      isOn &&
      strip === "group" &&
      attributes.get(slug)?.isGroupingRequired === true;

    if (!isKept) removable.add(slug);
  }

  if (isOn || strip === "group") return removable;

  for (const slug of attributes.get(picked)?.replaces ?? []) {
    removable.add(slug);
  }

  for (const { slug, standing } of attributes.values()) {
    if (standing) removable.add(slug);
  }

  return removable;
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
