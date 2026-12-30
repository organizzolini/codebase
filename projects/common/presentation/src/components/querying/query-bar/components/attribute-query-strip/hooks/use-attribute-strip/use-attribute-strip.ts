import {
  RELEVANCE_DEFAULT,
  RELEVANCE_SORT,
} from "../../../../query-bar.constants";
import { hasScoredRule, listSortLevels } from "../../../../query-bar.utilities";
import { expandLevels } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";

import type { UseQueryCatalogResult } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseQuerySlicesResult } from "../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeStrip,
} from "../../../attribute-menu/attribute-menu.types";
import type {
  FacetName,
  FacetPlace,
} from "../../../facet-actions/facet-actions.types";
import type {
  CollapseHandlers,
  EditedFilter,
  FacetsContext,
  QueryDrawing,
} from "../../attribute-query-strip.types";
import type { UseAttributeStripResult } from "./use-attribute-strip.types";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Works out what an attribute strip draws and writes.
 */
export function useAttributeStrip(): UseAttributeStripResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCollapseHandlers, toDrawing, toEditedAt, toFacets, toWritten };
}

// 🔏 Private Functions

/** The levels chosen beside a default that stands, or none once it is replaced. */
function toChosenBeside(
  levels: readonly QuerySortLevel[],
  { field, order }: QuerySortLevel,
  sets: readonly (readonly string[])[],
): QuerySortLevel[] | undefined {
  const chosen: QuerySortLevel[] = [];
  let exclusive: readonly string[] | undefined;

  // A loop rather than a callback keeps the call stacks shallow.
  for (const set of sets) if (set.includes(field)) exclusive ??= set;

  for (const [index, level] of levels.entries()) {
    if (level.field === field && level.order === order) {
      // Written last it still stands; ahead of others it was chosen.
      if (index === levels.length - 1) continue;

      return undefined;
    }

    if (!exclusive || exclusive.includes(level.field)) return undefined;

    chosen.push(level);
  }

  return chosen;
}

/**
 * Collapse all and Expand all, which only a grouping's headings take. Results
 * nest a root's attributes, so a level's place counts them.
 */
function toCollapseHandlers(
  {
    attributes,
    query,
    strip,
  }: {
    attributes: readonly Attribute[];
    query: QueryState;
    strip: AttributeStrip;
  },
  handlers: Readonly<CollapseHandlers>,
): CollapseHandlers {
  if (strip !== "group") return {};

  const toHandler =
    <Result>(handle: (level: number) => Result) =>
    (at: number): Result => {
      const before = query.grouping?.levels.slice(0, at) ?? [];

      return handle(expandLevels(attributes, before).length);
    };
  const { canCollapse, canExpand, onCollapseAll, onExpandAll } = handlers;

  return {
    canCollapse: canCollapse && toHandler(canCollapse),
    canExpand: canExpand && toHandler(canExpand),
    onCollapseAll: onCollapseAll && toHandler(onCollapseAll),
    onExpandAll: onExpandAll && toHandler(onExpandAll),
  };
}

/** What is drawn of a query: the standing default sort among its levels. */
function toDrawing(
  catalog: QueryCatalog,
  value: QueryState,
  canScore: UseQuerySlicesResult["canScore"],
): QueryDrawing {
  const { defaultSort, exclusiveSorts = [] } = catalog;
  const isScored =
    catalog.isRanked !== false &&
    canScore(catalog.attributes) &&
    hasScoredRule(value);
  const written = value.sorting?.levels ?? [];
  const levels = listSortLevels(written, isScored);
  // Relevance orders by default while scored, whatever set holds what.
  const fallback = isScored ? RELEVANCE_DEFAULT : defaultSort;
  const chosen =
    fallback &&
    toChosenBeside(levels, fallback, isScored ? [] : exclusiveSorts);
  const standing = chosen && fallback;
  const drawn = standing ? [...chosen, standing] : levels;
  const isAsWritten = !standing && drawn.length === written.length;
  const sorted = isAsWritten ? value : { ...value, sorting: { levels: drawn } };
  const standard = catalog.defaultGroup ?? [];
  const grouped =
    value.grouping === undefined && standard.length > 0 ? standard : undefined;
  const query = grouped ? { ...sorted, grouping: { levels: grouped } } : sorted;
  const chosenSorts = chosen ?? levels;

  return { catalog, chosen: chosenSorts, grouped, isScored, query, standing };
}

/** The index of the filter whose values are open, or -1 once none is. */
function toEditedAt(
  rules: readonly QueryFilterRule[],
  { at, either, field }: Readonly<EditedFilter>,
): number {
  const held = rules[at ?? -1];

  if (held?.field === field && held.either === either) return at ?? -1;

  let other = -1;

  // Loops rather than callbacks keep the call stacks shallow.
  for (const [index, rule] of rules.entries()) {
    if (rule.either !== either) continue;
    if (rule.field === field) return index;
    // An "or" goes on in another of its parts.
    if (either !== undefined && other === -1) other = index;
  }

  return other;
}

/** Each facet's place in the query, in the order drawn: an "or" together. */
function toFacetOrder(
  strip: AttributeStrip,
  { filtering, grouping, sorting }: QueryState,
): number[] {
  const items: readonly unknown[] =
    strip === "filter"
      ? (filtering?.rules ?? [])
      : strip === "sort"
        ? (sorting?.levels ?? [])
        : (grouping?.levels ?? []);
  const groups = new Map<number | string, number[]>();

  for (const [at, item] of items.entries()) {
    const key =
      strip === "filter"
        ? (filtering?.rules[at]?.either ?? at)
        : items.indexOf(item);
    const group = groups.get(key) ?? [];
    group.push(at);
    groups.set(key, group);
  }

  const order: number[] = [];

  for (const group of groups.values()) order.push(...group);

  return order;
}

/** The facets: their names, actions, operators or steps, and values. */
function toFacets({
  isFollowing,
  names,
  query,
  source,
  strip,
  ...context
}: Readonly<FacetsContext>): QueryFacetModel[] {
  const rules = query.filtering?.rules ?? [];
  const places = toFacetOrder(strip, query);
  const facets: QueryFacetModel[] = [];

  for (const [position, at] of places.entries()) {
    const rule = strip === "filter" ? rules[at] : undefined;
    const level = strip === "sort" ? query.sorting?.levels[at] : undefined;
    const field =
      rule?.field ?? level?.field ?? query.grouping?.levels[at] ?? "";
    const { name = field } = names[at] ?? {};
    const previous = rules[places[position - 1] ?? -1];
    const isJoined =
      rule?.either !== undefined && rule.either === previous?.either;
    const isFirst = position === 0 && !isFollowing;
    const segments = toSegments(
      { at, rule, words: names[at] },
      { ...context, query, source, strip },
    );

    // A group level may be a step of its attribute.
    const slug =
      strip === "group" ? (source.index.steps.get(field) ?? field) : field;
    const attribute = source.index.attributes.get(slug);

    facets.push({
      actions: { ...source, at },
      icon: attribute && context.catalog.toIcon?.(attribute),
      join: rule === undefined || isFirst ? undefined : isJoined ? "or" : "and",
      key: field,
      label: name,
      order: level?.order,
      segments,
    });
  }

  return facets;
}

/** A change's sort levels, less the standing default; a new ranking's, best first. */
function toNextLevels(
  { sorting }: QueryState,
  { query, standing }: Pick<QueryDrawing, "query" | "standing">,
): QuerySortLevel[] {
  const drawn = new Set<string>();

  for (const { field } of query.sorting?.levels ?? []) drawn.add(field);

  const own: QuerySortLevel[] = [];

  for (const level of sorting?.levels ?? []) {
    const { field, order } = level;

    if (field === standing?.field && order === standing.order) continue;

    // Relevance, newly picked, reads best first.
    const isNewRanking = field === RELEVANCE_SORT && !drawn.has(field);

    own.push(isNewRanking ? RELEVANCE_DEFAULT : level);
  }

  return own;
}

/**
 * A change over the standing default grouping: what it adds takes the default's
 * place, and the default alone is no grouping.
 */
function toOwnGrouping(
  grouping: QueryState["grouping"],
  standard: readonly string[],
): QueryState["grouping"] {
  const added: string[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const level of grouping?.levels ?? []) {
    if (!standard.includes(level)) added.push(level);
  }

  if (added.length > 0) return { levels: added };

  const isStandard =
    JSON.stringify(grouping?.levels) === JSON.stringify(standard);

  return isStandard ? undefined : grouping;
}

/** A query's sort levels, less the standing default as it stands. */
function toOwnLevels(
  { sorting }: QueryState,
  standing: QuerySortLevel | undefined,
): QuerySortLevel[] {
  const own: QuerySortLevel[] = [];

  for (const level of sorting?.levels ?? []) {
    const { field, order } = level;

    if (field !== standing?.field || order !== standing.order) own.push(level);
  }

  return own;
}

/** A facet's operator, and a filter's values, each of which opens its own. */
function toSegments(
  {
    at,
    rule,
    words,
  }: Readonly<
    Pick<FacetPlace, "at"> & {
      rule: QueryFilterRule | undefined;
      words: FacetName | undefined;
    }
  >,
  context: Readonly<Omit<FacetsContext, "isFollowing" | "names">>,
): QueryFacetSegmentModel[] {
  const { query, source, strip } = context;
  const { operator, values } = words ?? {};
  const segments: QueryFacetSegmentModel[] = [];

  if (operator !== undefined) {
    segments.push({
      key: "operator",
      label: operator,
      operator: {
        at,
        index: source.index,
        limits: context.catalog.limits,
        onChange: source.onChange,
        query,
        strip,
      },
    });
  }

  if (rule !== undefined) {
    const edited = { at, either: rule.either, field: rule.field };

    segments.push({
      isOpen: at === context.editedAt,
      key: "values",
      label: values ?? "Values",
      onOpenChange: (isOpen) => {
        context.onValues(edited, isOpen);
      },
      panel: (close): ReactElement => context.renderValues(close, edited),
    });
  }

  return segments;
}

/**
 * The caller's query with what a change touched, on page one, never writing a
 * default sort where it would stand. Else itself.
 */
function toWritten(
  value: QueryState,
  {
    catalog,
    grouped,
    isScored,
    query,
    setSlice,
    standing,
  }: Readonly<QueryDrawing & { setSlice: UseQueryCatalogResult["setSlice"] }>,
  next: QueryState,
): QueryState {
  let written = value;

  if (next.filtering !== query.filtering) {
    written = setSlice(written, "filtering", next.filtering);
  }

  if (next.grouping !== query.grouping) {
    const grouping = grouped
      ? toOwnGrouping(next.grouping, grouped)
      : next.grouping;

    if (grouping !== value.grouping) {
      written = setSlice(written, "grouping", grouping);
    }
  }

  if (next.sorting === query.sorting) return written;

  const own = toNextLevels(next, { query, standing });
  // Less a default that stands there anyway.
  const fallback = isScored ? RELEVANCE_DEFAULT : catalog.defaultSort;
  const sets = isScored ? [] : (catalog.exclusiveSorts ?? []);
  const chosen = (fallback && toChosenBeside(own, fallback, sets)) ?? own;

  if (JSON.stringify(chosen) === JSON.stringify(toOwnLevels(value, standing))) {
    return written;
  }

  const sorting = chosen.length === 0 ? undefined : { levels: chosen };

  return setSlice(written, "sorting", sorting);
}
