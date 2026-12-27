import type { Attribute } from "../../attribute-menu.types";

// 🌎 Public Functions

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

// 🔏 Private Functions
