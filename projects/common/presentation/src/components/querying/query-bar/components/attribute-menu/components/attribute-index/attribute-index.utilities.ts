import type { Attribute } from "../../attribute-menu.types";

// 🌎 Public Functions

/**
 * A grouping's facets or a sort's fields as the APIs count them: a root as its
 * attributes, disabled too, each once.
 */
export function expandFacets(
  attributes: readonly Attribute[],
  facets: readonly string[],
  strip: "group" | "sort" = "group",
): string[] {
  const expanded = new Set<string>();

  // Loops rather than callbacks keep these call stacks shallow.
  for (const facet of facets) {
    const found: { order: number; slug: string }[] = [];

    // Only a root holds what these take: an attribute holds values, never taken.
    for (const attribute of attributes) {
      const { isGroupable, isGroupingRequired, isSortable } = attribute;
      const isTaken =
        strip === "sort" ? isSortable : isGroupable || isGroupingRequired;

      for (const link of isTaken ? attribute.parents : []) {
        if (link.slug !== facet) continue;

        // A stepped attribute is grouped by its first step.
        const step =
          strip === "group" ? attribute.groupingSteps?.[0] : undefined;
        const slug = step?.slug ?? attribute.slug;
        let at = found.length;

        while (at > 0 && (found[at - 1]?.order ?? 0) > link.order) at--;

        found.splice(at, 0, { order: link.order, slug });
      }
    }

    for (const { slug } of found) expanded.add(slug);

    if (found.length === 0) expanded.add(facet);
  }

  return [...expanded];
}

/** The grouping with each root written out as its attributes; none where nothing is left. */
export function expandGrouping(
  attributes: readonly Attribute[],
  grouping: undefined | { facets: readonly string[] },
): undefined | { facets: string[] } {
  const facets: string[] = [];

  // Loops rather than callbacks keep these call stacks shallow.
  for (const facet of expandFacets(attributes, grouping?.facets ?? [])) {
    if (!isRoot(attributes, facet)) facets.push(facet);
  }

  return facets.length > 0 ? { facets } : undefined;
}

/**
 * The sort with each root written out as its attributes, each once and no more
 * than a sort takes; none where nothing is left.
 */
export function expandSorting<TFacet extends { field: string }>(
  attributes: readonly Attribute[],
  sorting: undefined | { facets: readonly TFacet[] },
  maximum: number,
): undefined | { facets: TFacet[] } {
  const sorted = new Map<string, TFacet>();

  for (const facet of sorting?.facets ?? []) {
    for (const slug of expandFacets(attributes, [facet.field], "sort")) {
      if (!isRoot(attributes, slug) && !sorted.has(slug)) {
        sorted.set(slug, { ...facet, field: slug });
      }
    }
  }

  return sorted.size > 0
    ? { facets: [...sorted.values()].slice(0, maximum) }
    : undefined;
}

// 🔏 Private Functions

/** Whether a slug names a root, which a link keeps and a read never does. */
function isRoot(attributes: readonly Attribute[], slug: string): boolean {
  for (const attribute of attributes) {
    if (attribute.slug === slug) return attribute.parents.length === 0;
  }

  return false;
}
