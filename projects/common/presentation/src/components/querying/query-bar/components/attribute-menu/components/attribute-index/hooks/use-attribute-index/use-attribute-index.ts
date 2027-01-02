import { expandFacets } from "../../attribute-index.utilities";

import type { QueryFilterRule } from "../../../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeStrip,
  MenuAttribute,
} from "../../../../attribute-menu.types";
import type { UseAttributeIndexResult } from "./use-attribute-index.types";

// 🔐 Private Constants

/** How deep a strip picks: 1 is an attribute, 2 a value. */
const DEPTHS = { filter: 2, group: 1, sort: 1 } as const;

// 🧩 Hook

/**
 * Indexes the catalog's attributes and counts their facets.
 */
export function useAttributeIndex(): UseAttributeIndexResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    indexAttributes,
    isPickedRule,
    splitFacets,
    toChildren,
    toReferences,
  };
}

// 🔏 Private Functions

/** Looks the attributes up once, for every row and tick that follows. */
function indexAttributes(attributes: readonly MenuAttribute[]): AttributeIndex {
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
  const { holders, listed } = toSelectable(attributes, children);
  const offered = { ...toOffered(attributes), select: listed };
  const ordered = toDeepestFirst(attributes);

  return {
    attributes: bySlug,
    children,
    covered: {
      filter: toCovered("filter", ordered, { children, offered }),
      group: toCovered("group", ordered, { children, offered }),
      select: toCovered("select", ordered, { children, offered }),
      sort: toCovered("sort", ordered, { children, offered }),
    },
    holders,
    inputs,
    // Said of a page, so of all its attributes alike.
    isSelectingRequired: attributes[0]?.isSelectingRequired === true,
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
function isPickedRule(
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
 * The facets, writing out any root that holds an attribute or its step, so that
 * a change to it leaves the root's others.
 */
function splitFacets(
  attributes: readonly Attribute[],
  facets: readonly string[],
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

  for (const facet of facets) {
    const members = expandFacets(attributes, [facet], strip);
    let isHolding = false;

    for (const member of members) {
      isHolding ||= (steps.get(member) ?? member) === split;
    }

    // Anything but a root stands for itself.
    for (const slug of isHolding ? members : [facet]) next.add(slug);
  }

  return [...next];
}

/** Each parent's children, in the order of their link to it. */
function toChildren(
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

/** What each box of a strip stands for, leaving out any with none. */
function toCovered(
  strip: AttributeStrip,
  ordered: readonly { attribute: Attribute; depth: number }[],
  { children, offered }: Pick<AttributeIndex, "children" | "offered">,
): Map<string, readonly string[]> {
  const covered = new Map<string, readonly string[]>();
  const own = new Set<string>();

  // Deepest first, so each parent finds its children done.
  for (const { attribute, depth } of ordered) {
    const { isDisabled, slug } = attribute;

    if (isDisabled || (depth > 0 && !offered[strip].has(slug))) continue;

    const held = new Set<string>();

    // Filter picks values, Group and Sort attributes, and Select either.
    const isOwn =
      strip === "select"
        ? attribute.isSelectable && (depth > 0 || !children.has(slug))
        : depth === DEPTHS[strip];

    if (isOwn) held.add(slug);
    if (isOwn && strip === "select") own.add(slug);

    for (const child of children.get(slug) ?? []) {
      for (const found of covered.get(child.slug) ?? []) held.add(found);
    }

    if (held.size > 0) covered.set(slug, [...held]);
  }

  // Its box picks it alone, though its root's picks all beneath it too.
  for (const slug of own) covered.set(slug, [slug]);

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

/** The slugs each strip but Select lists: what it offers, and what holds any. */
function toOffered(
  attributes: readonly Attribute[],
): Record<Exclude<AttributeStrip, "select">, Set<string>> {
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

/** An attribute's references, `link` first, each with what names it aloud. */
function toReferences({
  link,
  links = [],
  name,
}: Attribute): { href: string; label: string; spoken: string }[] {
  const references = link
    ? [{ href: link, label: "Learn more", spoken: `Learn more about ${name}` }]
    : [];

  for (const { href, label } of links) {
    references.push({ href, label, spoken: `${label}, ${name}` });
  }

  return references;
}

/** The slugs Select lists: what it offers, and all that holds any, also apart. */
function toSelectable(
  attributes: readonly Attribute[],
  children: AttributeIndex["children"],
): { holders: Set<string>; listed: Set<string> } {
  const above = new Map<string, Attribute["parents"]>();
  const holders = new Set<string>();
  const listed = new Set<string>();

  for (const { isSelectable, parents, slug } of attributes) {
    above.set(slug, parents);

    // A root over attributes is no choice of its own.
    if (isSelectable && (parents.length > 0 || !children.has(slug))) {
      listed.add(slug);
    }
  }

  // The set grows as it is read, up to the roots.
  for (const slug of listed) {
    for (const parent of above.get(slug) ?? []) {
      holders.add(parent.slug);
      listed.add(parent.slug);
    }
  }

  return { holders, listed };
}
