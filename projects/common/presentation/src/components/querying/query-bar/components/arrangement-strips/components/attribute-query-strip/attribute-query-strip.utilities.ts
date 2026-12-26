import { canScore } from "../../../../../query-link/query-link.utilities";
import {
  RELEVANCE_DEFAULT,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
} from "../../../../query-bar.constants";
import {
  hasScoredRule,
  listSortLevels,
  setSlice,
} from "../../../../query-bar.utilities";
import { expandLevels } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";
import { toChosenBeside } from "../sort-strip/sort-strip.utilities";

import { RESULTS_ROOT } from "./attribute-query-strip.constants";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  AttributeCatalog,
  QueryCatalogOption,
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeStrip,
  MenuAttribute,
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
} from "./attribute-query-strip.types";
import type { ReactElement } from "react";

// 🌎 Public Functions

/**
 * Collapse all and Expand all, which only a grouping's headings take. Results
 * nest a root's attributes, so a level's place counts them.
 */
export function toCollapseHandlers(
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
      const before = query.grouping?.levels?.slice(0, at) ?? [];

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
export function toDrawing(
  catalog: AttributeCatalog,
  value: QueryState,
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
  const standard = catalog.defaultGroup?.flat() ?? [];
  const grouped =
    value.grouping === undefined && standard.length > 0 ? standard : undefined;
  const query = grouped ? { ...sorted, grouping: { levels: grouped } } : sorted;
  const chosenSorts = chosen ?? levels;

  return { catalog, chosen: chosenSorts, grouped, isScored, query, standing };
}

/** The index of the filter whose values are open, or -1 once none is. */
export function toEditedAt(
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
export function toFacetOrder(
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
export function toFacets({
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
      rule?.field ?? level?.field ?? query.grouping?.levels?.[at] ?? "";
    const { name = field } = names[at] ?? {};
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
      key: field,
      label:
        rule?.either !== undefined &&
        rules[places[position - 1] ?? -1]?.either === rule.either
          ? `or ${name}`
          : name,
      order: level?.order,
      segments,
    });
  }

  return facets;
}

/**
 * The menus' attributes: other sorts under Results, and what Sort must know of
 * exclusive sets and the standing default.
 */
export function toMenuAttributes(
  catalog: AttributeCatalog,
  { grouped, isScored, query, standing }: Readonly<QueryDrawing>,
): readonly MenuAttribute[] {
  const listed = toWithResults(catalog, isScored);
  const sets = catalog.exclusiveSorts ?? [];
  const { sortingAttributes, sortingLevels = Infinity } = catalog.limits ?? {};
  const drawn = query.sorting?.levels ?? [];
  const reached = expandLevels(
    listed,
    drawn.map(({ field }) => field),
    "sort",
  ).length;
  // Reversing writes every level drawn, which the limits must take.
  const canReverse =
    drawn.length <= sortingLevels && reached <= (sortingAttributes ?? Infinity);
  const headings = new Set<string>();
  const replaces = new Map<string, readonly string[]>();

  for (const set of sets) {
    for (const member of set) {
      replaces.set(
        member,
        set.filter((slug) => slug !== member),
      );
    }
  }

  for (const { parents, slug } of listed) {
    for (const parent of replaces.has(slug) ? (parents ?? []) : []) {
      headings.add(parent.slug);
    }
  }

  const lone = toLoneDefault(listed, grouped);

  return listed.map((attribute) => {
    const { isSortHeading, slug } = attribute;

    return {
      ...attribute,
      isSortHeading: isSortHeading === true || headings.has(slug),
      replaces: replaces.get(slug),
      standing: standing?.field === slug ? { canReverse } : undefined,
      // Removed, it would only stand there again.
      isLoneDefault: slug === lone,
    };
  });
}

/**
 * The caller's query with what a change touched, on page one, never writing a
 * default sort where it would stand. Else itself.
 */
export function toWritten(
  value: QueryState,
  { catalog, grouped, isScored, query, standing }: Readonly<QueryDrawing>,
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

// 🔏 Private Functions

/** The attribute the default grouping's one level is, or is a step of. */
function toLoneDefault(
  attributes: readonly Attribute[],
  grouped: QueryDrawing["grouped"],
): string | undefined {
  if (grouped?.length !== 1) return undefined;

  const [level] = grouped;

  for (const attribute of attributes) {
    for (const step of attribute.groupingSteps ?? []) {
      if (step.slug === level) return attribute.slug;
    }
  }

  return level;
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
    !grouping?.filters?.length &&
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
  context: Readonly<Omit<FacetsContext, "names">>,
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

/** The attributes, then the sorts that are none of them, under Results. */
function toWithResults(
  { attributes, sorts = [] }: AttributeCatalog,
  isScored: boolean,
): MenuAttribute[] {
  const others = new Map<string, QueryCatalogOption>();

  if (isScored) others.set(RELEVANCE_SORT, RELEVANCE_OPTION);
  for (const sort of sorts) others.set(sort.slug, sort);
  // Relevance orders only what is scored.
  if (!isScored) others.delete(RELEVANCE_SORT);

  const listed: MenuAttribute[] = [];

  for (const attribute of attributes) {
    const isRelevance = attribute.slug === RELEVANCE_SORT;
    // A sort of the same slug is the attribute's own.
    const isSort = others.delete(attribute.slug);

    listed.push(
      isSort || isRelevance
        ? { ...attribute, isSortable: isScored || !isRelevance }
        : attribute,
    );
  }

  const results: Attribute[] = [];

  for (const { disabled, links, name, note = "", slug } of others.values()) {
    results.push({
      isDisabled: disabled === true,
      isFilteringRequired: false,
      isSortable: true,
      links,
      name,
      note,
      parents: [{ order: results.length, slug: RESULTS_ROOT }],
      slug,
    });
  }

  if (results.length === 0) return listed;

  const root: MenuAttribute = {
    isDisabled: false,
    isFilteringRequired: false,
    isSortHeading: true,
    name: "Results",
    note: "",
    slug: RESULTS_ROOT,
  };

  return [...listed, root, ...results];
}
