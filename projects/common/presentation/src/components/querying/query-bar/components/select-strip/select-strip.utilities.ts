import { listOffered, nameOf, toNodes } from "../../query-bar.utilities";

import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "./select-strip.constants";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryState,
} from "../../query-bar.types";
import type { SelectMenu } from "./select-strip.types";

// 🌎 Public Functions

/** The menu of what can be selected; metrics only when the catalog holds some. */
export function toSelectMenu(
  catalog: QueryCatalog,
  selecting: QueryState["selecting"],
): SelectMenu {
  const { attributes = [], metrics = [] } = selecting ?? {};
  const offered = listOffered(catalog.attributes, "select");
  const items = toItems(offered);
  const { ranks, sections } = toSections(offered, attributes);
  const options = catalog.metrics ?? [];
  const measured = new Map<string, string>();

  for (const slug of metrics) {
    measured.set(`${METRIC_PREFIX}${slug}`, nameOf(options, slug));
  }

  if (options.length > 0) {
    items.push({
      children: toNodes(options, METRIC_PREFIX),
      label: "Metrics",
      note: "Worked out for each group.",
      value: "metrics",
    });
  }

  const chosen = [...sections.values(), measured];
  const values: string[] = [];

  for (const section of chosen) values.push(...section.keys());

  return { chosen, items, ranks, values };
}

// 🔏 Private Functions

/** The menu's rows: a branch per heading as first met, the rest at the top. */
function toItems(attributes: readonly QueryAttribute[]): QueryMenuNode[] {
  const branches = new Map<string, QueryMenuNode[]>();
  const items: QueryMenuNode[] = [];

  for (const { links, name, note, select, slug } of attributes) {
    const value = `${ATTRIBUTE_PREFIX}${slug}`;
    const leaf = { label: name, links, note: select?.note ?? note, value };
    const heading = select?.heading;

    if (heading === undefined) {
      items.push(leaf);
    } else if (branches.has(heading)) {
      branches.get(heading)?.push(leaf);
    } else {
      const children = [leaf];

      branches.set(heading, children);
      items.push({ children, label: heading, value: `heading:${heading}` });
    }
  }

  return items;
}

/**
 * What is selected, by heading in the order first met, and where each
 * attribute's heading comes. An unknown slug has no heading.
 */
function toSections(
  attributes: readonly QueryAttribute[],
  selected: readonly string[],
): {
  ranks: Map<string, number>;
  sections: Map<string | undefined, Map<string, string>>;
} {
  const found = new Map<string, QueryAttribute>();
  const ranks = new Map<string, number>();
  const sections = new Map<string | undefined, Map<string, string>>();

  for (const attribute of attributes) {
    const heading = attribute.select?.heading;

    if (!sections.has(heading)) sections.set(heading, new Map());

    found.set(attribute.slug, attribute);
    ranks.set(attribute.slug, [...sections.keys()].indexOf(heading));
  }

  for (const slug of selected) {
    const heading = found.get(slug)?.select?.heading;
    const chosen = sections.get(heading) ?? new Map<string, string>();
    const name = found.get(slug)?.name ?? slug;

    sections.set(heading, chosen.set(`${ATTRIBUTE_PREFIX}${slug}`, name));
  }

  return { ranks, sections };
}
