import { RELEVANCE_SORT } from "../../../../../query-link/components/query-language/query-language.constants";
import {
  METRIC_PREFIX,
  RELEVANCE_DEFAULT,
} from "../../../../query-bar.constants";
import { hasScoredRule, listSortFacets } from "../../../../query-bar.utilities";
import { expandFacets } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";

import type {
  QueryFilterRule,
  QuerySortFacet,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type { UseQueryCatalogResult } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseQuerySlicesResult } from "../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type { QueryCatalog } from "../../../../query-bar.types";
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

/** The facets chosen beside a default that stands, or none once it is replaced. */
function toChosenBeside(
  facets: readonly QuerySortFacet[],
  { field, order }: QuerySortFacet,
  sets: readonly (readonly string[])[],
): QuerySortFacet[] | undefined {
  const chosen: QuerySortFacet[] = [];
  let exclusive: readonly string[] | undefined;

  // A loop rather than a callback keeps the call stacks shallow.
  for (const set of sets) if (set.includes(field)) exclusive ??= set;

  for (const [index, facet] of facets.entries()) {
    if (facet.field === field && facet.order === order) {
      // Written last it still stands; ahead of others it was chosen.
      if (index === facets.length - 1) continue;

      return undefined;
    }

    if (!exclusive || exclusive.includes(facet.field)) return undefined;

    chosen.push(facet);
  }

  return chosen;
}

/**
 * Collapse all and Expand all, which only a grouping's headings take. Results
 * nest a root's attributes, so a facet's place counts them.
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
      const before = query.grouping?.facets.slice(0, at) ?? [];

      return handle(expandFacets(attributes, before).length);
    };
  const { canCollapse, canExpand, onCollapseAll, onExpandAll } = handlers;

  return {
    canCollapse: canCollapse && toHandler(canCollapse),
    canExpand: canExpand && toHandler(canExpand),
    onCollapseAll: onCollapseAll && toHandler(onCollapseAll),
    onExpandAll: onExpandAll && toHandler(onExpandAll),
  };
}

/** What is drawn of a query: the standing default sort among its facets, and metrics among its selection. */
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
  const written = value.sorting?.facets ?? [];
  const facets = listSortFacets(written, isScored);
  // Relevance orders by default while scored, whatever set holds what.
  const fallback = isScored ? RELEVANCE_DEFAULT : defaultSort;
  const chosen =
    fallback &&
    toChosenBeside(facets, fallback, isScored ? [] : exclusiveSorts);
  const standing = chosen && fallback;
  const drawn = standing ? [...chosen, standing] : facets;
  const isAsWritten = !standing && drawn.length === written.length;
  const sorted = isAsWritten ? value : { ...value, sorting: { facets: drawn } };
  const standard = catalog.defaultGroup ?? [];
  const grouped =
    value.grouping === undefined && standard.length > 0 ? standard : undefined;
  const selecting = toSelected(value.selecting);
  const query =
    grouped || selecting
      ? {
          ...sorted,
          ...(grouped && { grouping: { facets: grouped } }),
          ...(selecting && { selecting }),
        }
      : sorted;
  const chosenSorts = chosen ?? facets;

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
  { filtering, grouping, selecting, sorting }: QueryState,
): number[] {
  const items: readonly unknown[] =
    {
      filter: filtering?.rules,
      group: grouping?.facets,
      select: selecting?.attributes,
      sort: sorting?.facets,
    }[strip] ?? [];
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
    const facet = strip === "sort" ? query.sorting?.facets[at] : undefined;
    const field =
      {
        filter: rule?.field,
        group: query.grouping?.facets[at],
        select: query.selecting?.attributes[at],
        sort: facet?.field,
      }[strip] ?? "";
    const { name = field } = names[at] ?? {};
    const previous = rules[places[position - 1] ?? -1];
    const isJoined =
      rule?.either !== undefined && rule.either === previous?.either;
    const isFirst = position === 0 && !isFollowing;
    const segments = toSegments(
      { at, rule, words: names[at] },
      { ...context, query, source, strip },
    );

    // A group facet may be a step of its attribute.
    const slug =
      strip === "group" ? (source.index.steps.get(field) ?? field) : field;
    const attribute = source.index.attributes.get(slug);

    facets.push({
      actions: { ...source, at },
      icon: attribute && context.catalog.toIcon?.(attribute),
      join: rule === undefined || isFirst ? undefined : isJoined ? "or" : "and",
      key: field,
      label: name,
      order: facet?.order,
      segments,
    });
  }

  return facets;
}

/** A change's sort facets, less the standing default; a new ranking's, best first. */
function toNextFacets(
  { sorting }: QueryState,
  { query, standing }: Pick<QueryDrawing, "query" | "standing">,
): QuerySortFacet[] {
  const drawn = new Set<string>();

  for (const { field } of query.sorting?.facets ?? []) drawn.add(field);

  const own: QuerySortFacet[] = [];

  for (const facet of sorting?.facets ?? []) {
    const { field, order } = facet;

    if (field === standing?.field && order === standing.order) continue;

    // Relevance, newly picked, reads best first.
    const isNewRanking = field === RELEVANCE_SORT && !drawn.has(field);

    own.push(isNewRanking ? RELEVANCE_DEFAULT : facet);
  }

  return own;
}

/** A query's sort facets, less the standing default as it stands. */
function toOwnFacets(
  { sorting }: QueryState,
  standing: QuerySortFacet | undefined,
): QuerySortFacet[] {
  const own: QuerySortFacet[] = [];

  for (const facet of sorting?.facets ?? []) {
    const { field, order } = facet;

    if (field !== standing?.field || order !== standing.order) own.push(facet);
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
  for (const facet of grouping?.facets ?? []) {
    if (!standard.includes(facet)) added.push(facet);
  }

  if (added.length > 0) return { facets: added };

  const isStandard =
    JSON.stringify(grouping?.facets) === JSON.stringify(standard);

  return isStandard ? undefined : grouping;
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

/** A selection with its metrics among its attributes; undefined with none. */
function toSelected({
  attributes = [],
  metrics = [],
}: Partial<NonNullable<QueryState["selecting"]>> = {}):
  | undefined
  | { attributes: string[] } {
  const selected = [...attributes];

  for (const slug of metrics) selected.push(`${METRIC_PREFIX}${slug}`);

  return metrics.length === 0 ? undefined : { attributes: selected };
}

/** A drawn selection, its metrics apart again. */
function toSplitSelection(
  selecting: QueryState["selecting"],
): QueryState["selecting"] {
  if (selecting === undefined) return undefined;

  const attributes: string[] = [];
  const metrics: string[] = [];

  for (const slug of selecting.attributes) {
    if (slug.startsWith(METRIC_PREFIX)) {
      metrics.push(slug.slice(METRIC_PREFIX.length));
    } else {
      attributes.push(slug);
    }
  }

  return { attributes, ...(metrics.length > 0 && { metrics }) };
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
  let written =
    next.selecting === query.selecting
      ? value
      : setSlice(value, "selecting", toSplitSelection(next.selecting));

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

  const own = toNextFacets(next, { query, standing });
  // Less a default that stands there anyway.
  const fallback = isScored ? RELEVANCE_DEFAULT : catalog.defaultSort;
  const sets = isScored ? [] : (catalog.exclusiveSorts ?? []);
  const chosen = (fallback && toChosenBeside(own, fallback, sets)) ?? own;

  if (JSON.stringify(chosen) === JSON.stringify(toOwnFacets(value, standing))) {
    return written;
  }

  const sorting = chosen.length === 0 ? undefined : { facets: chosen };

  return setSlice(written, "sorting", sorting);
}
