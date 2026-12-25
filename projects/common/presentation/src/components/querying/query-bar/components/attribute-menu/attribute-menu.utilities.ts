import { keepRequired } from "../../../query-link/query-link.utilities";
import { PICKING_OPERATORS } from "../../query-bar.constants";
import { toGrouping } from "../arrangement-strips/components/group-strip/group-strip.utilities";

import { boxState } from "./components/attribute-index/attribute-index.utilities";

import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../query-bar.types";
import type {
  AttributeChange,
  AttributeIndex,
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
    for (const rule of query.filtering?.rules ?? []) {
      const ticks = rule.either === either ? toTicks(index, rule) : [];

      for (const slug of ticks) picked.add(slug);
    }

    return picked;
  }

  for (const { field } of toLevels(query, strip)) {
    for (const slug of toMembers(index, strip, field)) picked.add(slug);
  }

  return picked;
}

/**
 * Ticks or unticks a box in Filter. Gives the query itself when nothing may
 * change.
 */
export function toggleFilter(
  index: AttributeIndex,
  query: QueryState,
  { either, path }: Readonly<AttributePick>,
): QueryState {
  const covered = index.covered.filter.get(path.at(-1) ?? "");

  if (covered === undefined || isDisabledPath(index, path)) return query;

  const rules = query.filtering?.rules ?? [];
  const picked = pickedSlugs(index, query, { either, strip: "filter" });
  const change = { either, path, targets: new Set(covered) };
  const changed =
    boxState(covered, picked) === "on"
      ? toClearedRules(index, rules, change)
      : toTickedRules(index, rules, change);
  const next = keepRequired(changed, rules, toRequiredRules(index, rules));

  return next === rules ? query : { ...query, filtering: { rules: next } };
}

/**
 * Ticks or unticks a box in Group or Sort. Gives the query itself when nothing
 * may change.
 */
export function toggleLevel(
  index: AttributeIndex,
  query: QueryState,
  { path, strip }: { path: readonly string[]; strip: "group" | "sort" },
): QueryState {
  const slug = path.at(-1) ?? "";
  const covered = index.covered[strip].get(slug);

  if (covered === undefined || isDisabledPath(index, path)) return query;

  const picked = pickedSlugs(index, query, { strip });
  const isOn = boxState(covered, picked) === "on";
  const next = toRemainingLevels(index, toLevels(query, strip), {
    added: isOn ? undefined : slug,
    removed: toRemovable(index, covered, isOn && strip === "group"),
    strip,
  });

  return next === undefined ? query : toLevelledQuery(query, strip, next);
}

// 🔏 Private Functions

/** Whether a disabled node is picked, or reached through one. */
function isDisabledPath(
  { attributes }: AttributeIndex,
  path: readonly string[],
): boolean {
  return path.some((slug) => attributes.get(slug)?.isDisabled === true);
}

/** The attributes whose own filters a ticked root takes the place of. */
function toAbsorbed(
  { children, covered }: AttributeIndex,
  [root = "", ...rest]: readonly string[],
): ReadonlySet<string> {
  const absorbed = new Set<string>();

  for (const { slug } of rest.length === 0 ? (children.get(root) ?? []) : []) {
    if (covered.filter.has(slug)) absorbed.add(slug);
  }

  return absorbed;
}

/** A rule no longer excepting what is ticked, else itself. */
function toAdmitting(
  rule: QueryFilterRule,
  targets: ReadonlySet<string>,
  isWidened: boolean,
): QueryFilterRule {
  if (isWidened && rule.operator === "IS" && rule.negated !== true) {
    return { ...rule, operator: "ANY", values: [] };
  }

  if (rule.operator !== "ANY") return rule;

  const values: string[] = [];

  for (const slug of rule.values) {
    if (!targets.has(slug)) values.push(slug);
  }

  return values.length === rule.values.length ? rule : { ...rule, values };
}

/**
 * The rules with some values unticked, each dropped once it ticks nothing: any
 * value takes them as exceptions, a list loses them.
 */
function toClearedRules(
  index: AttributeIndex,
  rules: readonly QueryFilterRule[],
  { either, targets }: AttributeChange,
): QueryFilterRule[] {
  const next: QueryFilterRule[] = [];

  for (const rule of rules) {
    const ticks = rule.either === either ? toTicks(index, rule) : [];
    const hits = new Set(ticks.filter((slug) => targets.has(slug)));

    if (hits.size === 0) {
      next.push(rule);
    } else if (rule.operator !== "ANY") {
      const values = rule.values.filter((slug) => !hits.has(slug));

      if (values.length > 0) next.push({ ...rule, values });
    } else if (hits.size < ticks.length) {
      const held = index.covered.filter.get(rule.field) ?? [];
      const excluded = new Set([...rule.values, ...hits]);
      // Exceptions read in menu order, whatever order they were unticked in.
      const values = new Set([
        ...held.filter((slug) => excluded.has(slug)),
        ...rule.values,
      ]);

      next.push({ ...rule, values: [...values] });
    }
  }

  return next;
}

/**
 * The values join the first listing filter on the path, else a new one.
 * Listing every value reads as any value.
 */
function toJoinedRules(
  { covered }: AttributeIndex,
  rules: readonly QueryFilterRule[],
  { either, path, targets }: AttributeChange,
): QueryFilterRule[] {
  const [root = "", attribute = root] = path;
  let found = -1;

  for (const [position, { either: own, field, operator }] of rules.entries()) {
    const isListing = operator === "IS" || operator === "ALL_OF";
    const isOnPath = field === root || field === attribute;

    if (found === -1 && own === either && isListing && isOnPath) {
      found = position;
    }
  }

  const at = found === -1 ? rules.length : found;
  const target: QueryFilterRule = rules[at] ?? {
    ...(either === undefined ? {} : { either }),
    field: attribute,
    operator: "IS",
    values: [],
  };
  // All of them, so a whole attribute reads whole where values are shared.
  const values = [...new Set([...target.values, ...targets])];
  let isEvery = target.operator === "IS";

  for (const slug of covered.filter.get(target.field) ?? []) {
    isEvery &&= values.includes(slug);
  }

  const next = [...rules];
  next[at] = isEvery
    ? { ...target, operator: "ANY", values: [] }
    : { ...target, values };

  return next;
}

/** The level an attribute is picked as: its first grouping step, in Group. */
function toLevel(
  { attributes }: AttributeIndex,
  strip: "group" | "sort",
  slug: string,
): string {
  const step = attributes.get(slug)?.groupingSteps?.[0];

  return strip === "group" && step !== undefined ? step.slug : slug;
}

/** The query with new levels, a removed one taking its filters. */
function toLevelledQuery(
  query: QueryState,
  strip: "group" | "sort",
  levels: readonly QuerySortLevel[],
): QueryState {
  if (strip === "sort") {
    const sorting = levels.length === 0 ? undefined : { levels };

    return { ...query, sorting };
  }

  const grouping = toGrouping({
    filters: [...(query.grouping?.filters ?? [])],
    levels: levels.map(({ field }) => field),
  });

  return { ...query, grouping };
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
  index: AttributeIndex,
  levels: readonly QuerySortLevel[],
  {
    added,
    removed,
    strip,
  }: {
    added: string | undefined;
    removed: ReadonlySet<string>;
    strip: "group" | "sort";
  },
): QuerySortLevel[] | undefined {
  const remaining = new Map<string, QuerySortLevel>();
  let at: number | undefined;

  for (const level of levels) {
    const members = toMembers(index, strip, level.field);
    const rest: QuerySortLevel[] = [];

    for (const member of members) {
      if (!removed.has(member)) {
        rest.push({ ...level, field: toLevel(index, strip, member) });
      }
    }

    const isSplit = rest.length < members.length;

    if (isSplit) at ??= remaining.size;

    for (const entry of isSplit ? rest : [level]) {
      if (!remaining.has(entry.field)) remaining.set(entry.field, entry);
    }
  }

  const next = [...remaining.values()];

  if (added === undefined) return at === undefined ? undefined : next;

  next.splice(at ?? next.length, 0, {
    field: toLevel(index, strip, added),
    order: "ASCENDING",
  });

  return next;
}

/** The attributes an untick may take: never a required grouping. */
function toRemovable(
  { attributes }: AttributeIndex,
  covered: readonly string[],
  keepsRequired: boolean,
): ReadonlySet<string> {
  const removable = new Set<string>();

  for (const slug of covered) {
    if (!keepsRequired || attributes.get(slug)?.isGroupingRequired !== true) {
      removable.add(slug);
    }
  }

  return removable;
}

/** The ordinary menu's rules on attributes that must stay filtered. */
function toRequiredRules(
  { attributes }: AttributeIndex,
  rules: readonly QueryFilterRule[],
): ReadonlySet<QueryFilterRule> {
  const required = new Set<QueryFilterRule>();

  for (const rule of rules) {
    if (
      rule.either === undefined &&
      attributes.get(rule.field)?.isFilteringRequired === true
    ) {
      required.add(rule);
    }
  }

  return required;
}

/**
 * The rules with some values ticked: exceptions to them go, and any still
 * unticked join a filter.
 */
function toTickedRules(
  index: AttributeIndex,
  rules: readonly QueryFilterRule[],
  change: AttributeChange,
): QueryFilterRule[] {
  const { either, targets } = change;
  const absorbed = toAbsorbed(index, change.path);
  const next: QueryFilterRule[] = [];
  const missing = new Set(targets);

  for (const rule of rules) {
    if (rule.either !== either) {
      next.push(rule);
      continue;
    }

    const isAbsorbed =
      absorbed.has(rule.field) && PICKING_OPERATORS.has(rule.operator);
    // A required filter cannot go, so it widens to what the root ticks.
    const isRequired =
      either === undefined &&
      index.attributes.get(rule.field)?.isFilteringRequired === true;

    if (isAbsorbed && !isRequired) continue;

    const kept = toAdmitting(rule, targets, isAbsorbed);
    next.push(kept);

    for (const slug of toTicks(index, kept)) missing.delete(slug);
  }

  return missing.size === 0 ? next : toJoinedRules(index, next, change);
}

/** The values a rule ticks: those it lists, or any value's all but those. */
function toTicks(
  { covered }: AttributeIndex,
  { field, operator, values }: QueryFilterRule,
): readonly string[] {
  if (!PICKING_OPERATORS.has(operator)) return [];

  const named = new Set(values);
  const ticks: string[] = [];

  for (const slug of covered.filter.get(field) ?? []) {
    if (named.has(slug) !== (operator === "ANY")) ticks.push(slug);
  }

  return ticks;
}
