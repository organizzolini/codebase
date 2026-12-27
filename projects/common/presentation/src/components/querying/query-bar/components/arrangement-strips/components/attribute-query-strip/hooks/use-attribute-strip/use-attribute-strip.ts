import {
  RELEVANCE_DEFAULT,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
} from "../../../../../../query-bar.constants";
import {
  hasScoredRule,
  listSortLevels,
} from "../../../../../../query-bar.utilities";
import { RESULTS_ROOT } from "../../attribute-query-strip.constants";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../../../query-strip/query-strip.types";
import type {
  AttributeCatalog,
  QueryCatalogOption,
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeStrip,
  MenuAttribute,
} from "../../../../../attribute-menu/attribute-menu.types";
import type {
  CollapseHandlers,
  EditedFilter,
  FacetsContext,
  QueryDrawing,
} from "../../attribute-query-strip.types";
import type { ReactElement } from "react";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useQuerySlices } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useSorting } from "../../../sort-strip/hooks/use-sorting/use-sorting";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseQuerySlicesResult } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type { UseSortingResult } from "../../../sort-strip/hooks/use-sorting/use-sorting.types";
import type { UseQueryCatalogResult } from "../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import { useCallback } from "react";
import type { UseAttributeStripResult } from "./use-attribute-strip.types";

// 🧩 Hook

/**
 * DOC:use-attribute-strip
 */
export function useAttributeStrip(): UseAttributeStripResult {
  // 🪝 Hooks
  const { expandLevels } = useAttributeIndex();
  const { canScore } = useQuerySlices();
  const { toChosenBeside } = useSorting();
  const { setSlice } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toCollapseHandlers = useCallback(
    (
      options: {
        attributes: readonly Attribute[];
        query: QueryState;
        strip: AttributeStrip;
      },
      handlers: Readonly<CollapseHandlers>,
    ): CollapseHandlers =>
      toCollapseHandlersUsing(expandLevels, options, handlers),
    [expandLevels],
  );
  const toDrawing = useCallback(
    (catalog: AttributeCatalog, value: QueryState): QueryDrawing =>
      toDrawingUsing(canScore, toChosenBeside, catalog, value),
    [canScore, toChosenBeside],
  );
  const toMenuAttributes = useCallback(
    (
      catalog: AttributeCatalog,
      options1: Readonly<QueryDrawing>,
    ): readonly MenuAttribute[] =>
      toMenuAttributesUsing(expandLevels, catalog, options1),
    [expandLevels],
  );
  const toWritten = useCallback(
    (
      value: QueryState,
      options1: Readonly<QueryDrawing>,
      next: QueryState,
    ): QueryState =>
      toWrittenUsing(setSlice, toChosenBeside, value, options1, next),
    [setSlice, toChosenBeside],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toCollapseHandlers,
    toDrawing,
    toEditedAt,
    toFacetOrder,
    toFacets,
    toMenuAttributes,
    toWritten,
  };
}

// 🔏 Private Functions

/**
 * Collapse all and Expand all, which only a grouping's headings take. Results
 * nest a root's attributes, so a level's place counts them.
 */
function toCollapseHandlersUsing(
  expandLevels: UseAttributeIndexResult["expandLevels"],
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
    (handle: (level: number) => void) =>
    (at: number): void => {
      const before = query.grouping?.levels?.slice(0, at) ?? [];

      handle(expandLevels(attributes, before).length);
    };
  const { onCollapseAll, onExpandAll } = handlers;

  return {
    onCollapseAll: onCollapseAll && toHandler(onCollapseAll),
    onExpandAll: onExpandAll && toHandler(onExpandAll),
  };
}

/** What is drawn of a query: the standing default sort among its levels. */
function toDrawingUsing(
  canScore: UseQuerySlicesResult["canScore"],
  toChosenBeside: UseSortingResult["toChosenBeside"],
  catalog: AttributeCatalog,
  value: QueryState,
): QueryDrawing {
  const { defaultSort, exclusiveSorts = [] } = catalog;
  const isScored = canScore(catalog.attributes) && hasScoredRule(value);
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
  const query = isAsWritten ? value : { ...value, sorting: { levels: drawn } };

  return { catalog, chosen: chosen ?? levels, isScored, query, standing };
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
    const { name = field, operator, values } = names[at] ?? {};
    const segments: QueryFacetSegmentModel[] = [];

    if (operator !== undefined) {
      segments.push({
        key: "operator",
        label: operator,
        operator: {
          at,
          index: source.index,
          limits: context.limits,
          onChange: source.onChange,
          query,
          strip,
        },
      });
    }

    if (rule !== undefined) {
      const edited = { at, either: rule.either, field };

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

    facets.push({
      actions: { ...source, at },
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
function toMenuAttributesUsing(
  expandLevels: UseAttributeIndexResult["expandLevels"],
  catalog: AttributeCatalog,
  { isScored, query, standing }: Readonly<QueryDrawing>,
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

  return listed.map((attribute) => {
    const { isSortHeading, slug } = attribute;

    return {
      ...attribute,
      isSortHeading: isSortHeading === true || headings.has(slug),
      replaces: replaces.get(slug),
      standing: standing?.field === slug ? { canReverse } : undefined,
    };
  });
}

/**
 * The caller's query with what a change touched, on page one, never writing a
 * default sort where it would stand. Else itself.
 */
function toWrittenUsing(
  setSlice: UseQueryCatalogResult["setSlice"],
  toChosenBeside: UseSortingResult["toChosenBeside"],
  value: QueryState,
  { catalog, isScored, query, standing }: Readonly<QueryDrawing>,
  next: QueryState,
): QueryState {
  let written = value;

  if (next.filtering !== query.filtering) {
    written = setSlice(written, "filtering", next.filtering);
  }

  if (next.grouping !== query.grouping) {
    written = setSlice(written, "grouping", next.grouping);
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
