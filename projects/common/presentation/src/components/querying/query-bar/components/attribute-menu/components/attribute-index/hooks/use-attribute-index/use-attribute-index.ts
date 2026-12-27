import { ATTRIBUTE_PREFIX } from "../../../../../presentation-strips/components/select-strip/select-strip.constants";
import { expandLevels } from "../../attribute-index.utilities";

import type { QueryCatalog } from "../../../../../../query-bar.types";
import type {
  SelectChoices,
  SelectRow,
} from "../../../../../presentation-strips/components/select-strip/select-strip.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeStrip,
  MenuAttribute,
} from "../../../../attribute-menu.types";
import type { UseAttributeIndexResult } from "./use-attribute-index.types";

// 🧩 Hook

/**
 * Indexes the catalog's attributes and counts their levels.
 */
export function useAttributeIndex(): UseAttributeIndexResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { indexAttributes, splitLevels, toReferences, toSharedChoices };
}

// 🔏 Private Functions

/** Lists one attribute, with its selectable values beneath it. */
function addChoice(
  { offered, tree }: SelectChoices,
  {
    isSelectable,
    nested,
    row,
  }: {
    isSelectable: boolean;
    nested: SelectRow[];
    row: SelectRow;
  },
): void {
  if (isSelectable) offered.push(row);
  else if (nested.length === 0) return;

  offered.push(...nested);

  if (nested.length === 0) {
    tree.push(row);

    return;
  }

  // Its own box picks itself, else its values.
  const value = `${ATTRIBUTE_PREFIX}${row.slug}`;
  const node = { label: row.name, nests: true, value };

  tree.push({
    ...row,
    children: nested,
    ...(isSelectable ? { node } : { picksLeaves: true }),
  });
}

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
 * The levels, writing out any root that holds an attribute or its step, so that
 * a change to it leaves the root's others.
 */
function splitLevels(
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

/**
 * The selectable, under their root's name. One not itself selectable is a
 * branch picking its values.
 */
function toSharedChoices(catalog: QueryCatalog): SelectChoices {
  const children = toChildren(catalog.attributes);
  const lists: SelectChoices = { offered: [], tree: [] };

  for (const root of catalog.attributes) {
    if (root.parents.length > 0) continue;

    const beneath = children.get(root.slug);
    const heading = beneath && root.name;

    for (const attribute of beneath ?? [root]) {
      const nested: SelectRow[] = [];

      for (const value of (beneath && children.get(attribute.slug)) ?? []) {
        if (!value.isSelectable) continue;

        nested.push({
          disabled: value.isDisabled,
          heading,
          icon: catalog.toIcon?.(value),
          links: toReferences(value),
          name: value.name,
          note: value.note,
          slug: value.slug,
        });
      }

      addChoice(lists, {
        isSelectable: attribute.isSelectable,
        nested,
        row: {
          disabled: attribute.isDisabled,
          heading,
          icon: catalog.toIcon?.(attribute),
          links: toReferences(attribute),
          name: attribute.name,
          note: attribute.note,
          slug: attribute.slug,
        },
      });
    }
  }

  return lists;
}
