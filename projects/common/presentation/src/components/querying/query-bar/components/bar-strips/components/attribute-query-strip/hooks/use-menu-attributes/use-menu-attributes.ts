import {
  BARE_ATTRIBUTE,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
} from "../../../../../../query-bar.constants";
import { expandLevels } from "../../../../../attribute-menu/components/attribute-index/attribute-index.utilities";
import { RESULTS_ROOT } from "../../attribute-query-strip.constants";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  MenuAttribute,
} from "../../../../../attribute-menu/attribute-menu.types";
import type { QueryDrawing } from "../../attribute-query-strip.types";
import type { UseMenuAttributesResult } from "./use-menu-attributes.types";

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
  return { toMenuAttributes };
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

/**
 * The menus' attributes: other sorts under Results, and what Sort must know of
 * exclusive sets and the standing default.
 */
function toMenuAttributes(
  catalog: QueryCatalog,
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
    };
  });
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
