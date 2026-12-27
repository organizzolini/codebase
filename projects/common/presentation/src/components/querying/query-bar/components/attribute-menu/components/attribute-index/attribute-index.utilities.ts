import type { QueryFilterRule } from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeStrip,
  BoxState,
  MenuAttribute,
} from "../../attribute-menu.types";

// 🌎 Public Functions

/** How a box over some slugs is drawn, given what is picked. */
export function boxState(
  covered: readonly string[] | undefined,
  picked: ReadonlySet<string>,
): BoxState {
  let count = 0;

  for (const slug of covered ?? []) count += picked.has(slug) ? 1 : 0;

  if (count === 0) return "off";

  return count === covered?.length ? "on" : "partial";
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

/** Looks the attributes up once, for every row and tick that follows. */
export function indexAttributes(
  attributes: readonly MenuAttribute[],
): AttributeIndex {
  const bySlug = new Map<string, MenuAttribute>();
  const inputs = new Set<string>();
  const roots: Attribute[] = [];
  const steps = new Map<string, string>();

  for (const attribute of attributes) {
    const { parents, slug, valueType } = attribute;
    bySlug.set(slug, attribute);

    if (parents.length === 0) roots.push(attribute);

    if ((valueType ?? "CATEGORY") !== "CATEGORY") inputs.add(slug);

    for (const step of attribute.groupingSteps ?? []) {
      steps.set(step.slug, slug);
    }
  }

  const children = toChildren(attributes);
  const offered = toOffered(attributes);
  const ordered = toDeepestFirst(attributes);

  return {
    attributes: bySlug,
    children,
    covered: {
      filter: toCovered("filter", ordered, { children, offered }),
      group: toCovered("group", ordered, { children, offered }),
      sort: toCovered("sort", ordered, { children, offered }),
    },
    inputs,
    offered,
    ranged: toRanged(attributes),
    roots,
    steps,
  };
}

/**
 * Whether a filter's values are picked: any typed attribute's are typed, unless
 * they are all values it holds.
 */
export function isPickedRule(
  { attributes, inputs }: AttributeIndex,
  { field, values }: QueryFilterRule,
): boolean {
  if (!inputs.has(field)) return true;

  // A loop rather than callbacks keeps the call stacks shallow.
  for (const value of values) {
    let isHeld = false;

    for (const parent of attributes.get(value)?.parents ?? []) {
      isHeld ||= parent.slug === field;
    }

    if (!isHeld) return false;
  }

  return values.length > 0;
}

/**
 * The levels, writing out any root that holds an attribute or its step, so that
 * a change to it leaves the root's others.
 */
export function splitLevels(
  attributes: readonly Attribute[],
  levels: readonly string[],
  { field, strip = "group" }: { field: string; strip?: "group" | "sort" },
): string[] {
  const steps = new Map<string, string>();

  for (const attribute of attributes) {
    for (const step of attribute.groupingSteps ?? []) {
      steps.set(step.slug, attribute.slug);
    }
  }

  const split = steps.get(field) ?? field;
  const next = new Set<string>();

  for (const level of levels) {
    const members = expandLevels(attributes, [level], strip);
    let isHolding = false;

    for (const member of members) {
      isHolding ||= (steps.get(member) ?? member) === split;
    }

    // Anything but a root stands for itself.
    for (const slug of isHolding ? members : [level]) next.add(slug);
  }

  return [...next];
}

/** Each parent's children, in the order of their link to it. */
export function toChildren(
  attributes: readonly Attribute[],
): Map<string, Attribute[]> {
  const children = new Map<string, Attribute[]>();
  const orders = new Map<string, number[]>();

  for (const child of attributes) {
    for (const { order, slug } of child.parents) {
      const siblings = children.get(slug) ?? [];
      const held = orders.get(slug) ?? [];
      let at = held.length;

      // Inserted rather than sorted: a comparer would deepen the call stack.
      while (at > 0 && (held[at - 1] ?? 0) > order) at--;

      siblings.splice(at, 0, child);
      held.splice(at, 0, order);
      children.set(slug, siblings);
      orders.set(slug, held);
    }
  }

  return children;
}

// 🔏 Private Functions

/** What each box of a strip stands for, leaving out any with none. */
function toCovered(
  strip: AttributeStrip,
  ordered: readonly { attribute: Attribute; depth: number }[],
  { children, offered }: Pick<AttributeIndex, "children" | "offered">,
): Map<string, readonly string[]> {
  const covered = new Map<string, readonly string[]>();

  // Deepest first, so each parent finds its children done.
  for (const { attribute, depth } of ordered) {
    const { isDisabled, slug } = attribute;

    if (isDisabled || (depth > 0 && !offered[strip].has(slug))) continue;

    const held = new Set<string>();

    // Filter picks values, Group and Sort pick attributes.
    if (depth === (strip === "filter" ? 2 : 1)) held.add(slug);

    for (const child of children.get(slug) ?? []) {
      for (const found of covered.get(child.slug) ?? []) held.add(found);
    }

    if (held.size > 0) covered.set(slug, [...held]);
  }

  return covered;
}

/** The nodes, values first, then attributes, then roots. */
function toDeepestFirst(
  attributes: readonly Attribute[],
): { attribute: Attribute; depth: number }[] {
  const roots = new Set<string>();

  for (const { parents, slug } of attributes) {
    if (parents.length === 0) roots.add(slug);
  }

  // 0 is a root, 1 an attribute and 2 a value.
  const values: { attribute: Attribute; depth: number }[] = [];
  const fields: { attribute: Attribute; depth: number }[] = [];
  const tops: { attribute: Attribute; depth: number }[] = [];

  for (const attribute of attributes) {
    const { parents } = attribute;
    let depth = parents.length > 0 ? 2 : 0;

    for (const { slug } of parents) {
      if (roots.has(slug)) depth = 1;
    }

    const found = depth === 2 ? values : depth === 1 ? fields : tops;
    found.push({ attribute, depth });
  }

  return [...values, ...fields, ...tops];
}

/** The slugs each strip lists: what it offers, and a root holding any. */
function toOffered(
  attributes: readonly Attribute[],
): Record<AttributeStrip, Set<string>> {
  const filter = new Set<string>();
  const group = new Set<string>();
  const sort = new Set<string>();
  const roots = new Set<string>();

  for (const { parents, slug } of attributes) {
    if (parents.length === 0) roots.add(slug);
  }

  for (const attribute of attributes) {
    const { isFilteringRequired, isGroupingRequired, parents, slug } =
      attribute;
    const strips = [
      [filter, attribute.isFilterable || isFilteringRequired],
      [group, attribute.isGroupable || isGroupingRequired],
      [sort, attribute.isSortable],
    ] as const;
    const held = [slug];

    for (const parent of parents) {
      if (roots.has(parent.slug)) held.push(parent.slug);
    }

    for (const [offered, isOffered] of strips) {
      for (const listed of isOffered ? held : []) offered.add(listed);
    }
  }

  return { filter, group, sort };
}

/** The attribute of each step with ranges, but for a slug an attribute has. */
function toRanged(attributes: readonly Attribute[]): Map<string, string> {
  const ranged = new Map<string, string>();

  for (const { groupingSteps, slug } of attributes) {
    for (const step of groupingSteps ?? []) {
      if (step.buckets?.length) ranged.set(step.slug, slug);
    }
  }

  for (const { slug } of attributes) ranged.delete(slug);

  return ranged;
}
