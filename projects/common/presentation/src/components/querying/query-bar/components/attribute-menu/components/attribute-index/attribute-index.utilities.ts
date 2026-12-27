import type { Attribute } from "../../attribute-menu.types";

// 🌎 Public Functions

/** The grouping with each root written out as its attributes; none where nothing is left. */
export function expandGrouping(
  attributes: readonly Attribute[],
  grouping: undefined | { levels: readonly string[] },
): undefined | { levels: string[] } {
  const levels: string[] = [];

  // Loops rather than callbacks keep these call stacks shallow.
  for (const level of expandLevels(attributes, grouping?.levels ?? [])) {
    if (!isRoot(attributes, level)) levels.push(level);
  }

  return levels.length > 0 ? { levels } : undefined;
}

/**
 * A grouping's levels or a sort's fields as the APIs count them: a root as its
 * attributes, disabled too, each once.
 */
export function expandLevels(
  attributes: readonly Attribute[],
  levels: readonly string[],
  strip: "group" | "sort" = "group",
): string[] {
  const expanded = new Set<string>();

  // Loops rather than callbacks keep these call stacks shallow.
  for (const level of levels) {
    const found: { order: number; slug: string }[] = [];

    // Only a root holds what these take: an attribute holds values, never taken.
    for (const attribute of attributes) {
      const { isGroupable, isGroupingRequired, isSortable } = attribute;
      const isTaken =
        strip === "sort" ? isSortable : isGroupable || isGroupingRequired;

      for (const link of isTaken ? attribute.parents : []) {
        if (link.slug !== level) continue;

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

    if (found.length === 0) expanded.add(level);
  }

  return [...expanded];
}

/**
 * The sort with each root written out as its attributes, each once and no more
 * than a sort takes; none where nothing is left.
 */
export function expandSorting<TLevel extends { field: string }>(
  attributes: readonly Attribute[],
  sorting: undefined | { levels: readonly TLevel[] },
  maximum: number,
): undefined | { levels: TLevel[] } {
  const sorted = new Map<string, TLevel>();

  for (const level of sorting?.levels ?? []) {
    for (const slug of expandLevels(attributes, [level.field], "sort")) {
      if (!isRoot(attributes, slug) && !sorted.has(slug)) {
        sorted.set(slug, { ...level, field: slug });
      }
    }
  }

  return sorted.size > 0
    ? { levels: [...sorted.values()].slice(0, maximum) }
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
