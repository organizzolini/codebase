import { RELEVANCE_SORT } from "../../../../../query-link/components/query-language/query-language.constants";
import {
  BARE_ATTRIBUTE,
  METRIC_PREFIX,
  RELEVANCE_OPTION,
} from "../../../../query-bar.constants";
import { expandFacets } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";
import {
  METRICS_ROOT,
  RESULTS_ROOT,
} from "../../attribute-query-strip.constants";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeStrip,
  MenuAttribute,
} from "../../../attribute-menu/attribute-menu.types";
import type { QueryDrawing } from "../../attribute-query-strip.types";
import type { UseMenuAttributesResult } from "./use-menu-attributes.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Lists the attributes a strip's menus offer.
 */
export function useMenuAttributes(): UseMenuAttributesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isStripOffered, toMenuAttributes, toMenuIcon };
}

// 🔏 Private Functions

/** Whether a strip has anything to offer: only Select, unlike the others, may have nothing. */
function isStripOffered(
  { isLoading }: QueryCatalog,
  { offered }: Pick<AttributeIndex, "offered">,
  strip: AttributeStrip,
): boolean {
  return strip !== "select" || isLoading === true || offered.select.size > 0;
}

/** The attribute the default grouping's one facet is, or is a step of. */
function toLoneDefault(
  attributes: readonly Attribute[],
  grouped: QueryDrawing["grouped"],
): string | undefined {
  if (grouped?.length !== 1) return undefined;

  const [facet] = grouped;

  for (const attribute of attributes) {
    for (const step of attribute.groupingSteps ?? []) {
      if (step.slug === facet) return attribute.slug;
    }
  }

  return facet;
}

/**
 * The menus' attributes: other sorts under Results, metrics under their
 * branches, and what Sort must know of exclusive sets and the standing default.
 */
function toMenuAttributes(
  catalog: QueryCatalog,
  { grouped, isScored, query, standing }: Readonly<QueryDrawing>,
): readonly MenuAttribute[] {
  const listed = [
    ...toWithResults(catalog, isScored),
    ...toMetricAttributes(catalog),
  ];
  const sets = catalog.exclusiveSorts ?? [];
  const { sortingAttributes, sortingFacets = Infinity } = catalog.limits ?? {};
  const drawn = query.sorting?.facets ?? [];
  const reached = expandFacets(
    listed,
    drawn.map(({ field }) => field),
    "sort",
  ).length;
  // Reversing writes every facet drawn, which the limits must take.
  const canReverse =
    drawn.length <= sortingFacets && reached <= (sortingAttributes ?? Infinity);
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
    for (const parent of replaces.has(slug) ? parents : []) {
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
      isSelectingRequired: catalog.requiresSelect,
    };
  });
}

/** Draws an attribute's icon: its own, such as a metric's, else the catalog's. */
function toMenuIcon({
  toIcon,
}: QueryCatalog): (attribute: MenuAttribute) => ReactNode {
  return (attribute): ReactNode => attribute.glyph ?? toIcon?.(attribute);
}

/**
 * The metrics as attributes Select offers, each branch a root of its own and
 * the rest under one, their slugs apart from the attributes'.
 */
function toMetricAttributes({ metrics = [] }: QueryCatalog): MenuAttribute[] {
  const loose: QueryCatalogOption[] = [];
  const roots: QueryCatalogOption[] = [];

  for (const metric of metrics) {
    (metric.children === undefined ? loose : roots).push(metric);
  }

  if (loose.length > 0) {
    roots.push({
      children: loose,
      name: "Metrics",
      note: "Worked out for each group.",
      slug: METRICS_ROOT,
    });
  }

  const listed: MenuAttribute[] = [];

  for (const root of roots) {
    const parents = [{ order: 0, slug: `${METRIC_PREFIX}${root.slug}` }];

    for (const option of [root, ...(root.children ?? [])]) {
      const { disabled, icon, links, name, note = "", slug } = option;

      listed.push({
        ...BARE_ATTRIBUTE,
        glyph: icon,
        isDisabled: disabled === true,
        isSelectable: option !== root,
        links,
        name,
        note,
        parents: option === root ? [] : parents,
        slug: `${METRIC_PREFIX}${slug}`,
      });
    }
  }

  return listed;
}

/** The attributes, then the sorts that are none of them, under Results. */
function toWithResults(
  { attributes, sorts = [] }: QueryCatalog,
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
      ...BARE_ATTRIBUTE,
      isDisabled: disabled === true,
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
    ...BARE_ATTRIBUTE,
    isSortHeading: true,
    name: "Results",
    slug: RESULTS_ROOT,
  };

  return [...listed, root, ...results];
}
