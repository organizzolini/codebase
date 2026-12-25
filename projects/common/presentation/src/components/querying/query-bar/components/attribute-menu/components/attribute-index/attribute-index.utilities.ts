import type {
  Attribute,
  AttributeIndex,
  AttributeStrip,
  BoxState,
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

/** Looks the attributes up once, for every row and tick that follows. */
export function indexAttributes(
  attributes: readonly Attribute[],
): AttributeIndex {
  const bySlug = new Map<string, Attribute>();
  const steps = new Map<string, string>();

  for (const attribute of attributes) {
    bySlug.set(attribute.slug, attribute);

    for (const step of attribute.groupingSteps ?? []) {
      steps.set(step.slug, attribute.slug);
    }
  }

  const children = toChildren(attributes);

  return {
    attributes: bySlug,
    children,
    covered: {
      filter: toCovered("filter", attributes, children),
      group: toCovered("group", attributes, children),
      sort: toCovered("sort", attributes, children),
    },
    roots: attributes.filter(({ parents }) => !parents?.length),
    steps,
  };
}

// 🔏 Private Functions

/** Whether a strip offers an attribute or value. */
function isOffered(strip: AttributeStrip, attribute: Attribute): boolean {
  if (strip === "sort") return attribute.isSortable === true;

  return strip === "group"
    ? attribute.isGroupable === true || attribute.isGroupingRequired === true
    : attribute.isFilterable === true || attribute.isFilteringRequired;
}

/** Each parent's children, in the order of their link to it. */
function toChildren(
  attributes: readonly Attribute[],
): Map<string, Attribute[]> {
  const links = new Map<string, { child: Attribute; order: number }[]>();

  for (const child of attributes) {
    for (const { order, slug } of child.parents ?? []) {
      const siblings = links.get(slug) ?? [];
      siblings.push({ child, order });
      links.set(slug, siblings);
    }
  }

  const children = new Map<string, Attribute[]>();

  for (const [slug, siblings] of links) {
    siblings.sort((left, right) => left.order - right.order);
    children.set(
      slug,
      siblings.map(({ child }) => child),
    );
  }

  return children;
}

/** What each box of a strip stands for, leaving out any with none. */
function toCovered(
  strip: AttributeStrip,
  attributes: readonly Attribute[],
  children: ReadonlyMap<string, readonly Attribute[]>,
): Map<string, readonly string[]> {
  const covered = new Map<string, readonly string[]>();

  // Deepest first, so each parent finds its children done.
  for (const { attribute, depth } of toDeepestFirst(attributes)) {
    const { isDisabled, slug } = attribute;

    if (isDisabled || (depth > 0 && !isOffered(strip, attribute))) continue;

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
    if (!parents?.length) roots.add(slug);
  }

  // 0 is a root, 1 an attribute and 2 a value.
  const values: { attribute: Attribute; depth: number }[] = [];
  const fields: { attribute: Attribute; depth: number }[] = [];
  const tops: { attribute: Attribute; depth: number }[] = [];

  for (const attribute of attributes) {
    const { parents } = attribute;
    let depth = parents?.length ? 2 : 0;

    for (const { slug } of parents ?? []) {
      if (roots.has(slug)) depth = 1;
    }

    const found = depth === 2 ? values : depth === 1 ? fields : tops;
    found.push({ attribute, depth });
  }

  return [...values, ...fields, ...tops];
}
