import { findOption, listOffered } from "../../query-bar.utilities";
import {
  toNodes,
  toPlainWhenFlat,
} from "../group-strip/components/query-nodes/query-nodes.utilities";

import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "./select-strip.constants";

import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryCatalog,
  QueryCatalogNodeOption,
  QueryCatalogOption,
  QueryState,
} from "../../query-bar.types";
import type { SelectMenu } from "./select-strip.types";

// 🌎 Public Functions

/** The menu of what can be selected; metrics only when the catalog holds some. */
export function toSelectMenu(
  catalog: QueryCatalog,
  selecting: QueryState["selecting"],
  tree: readonly QueryAttributeRow[],
): SelectMenu {
  const { attributes = [], metrics = [] } = selecting ?? {};
  const offered = listOffered(catalog.attributes, "select");
  const { headings, rows } = toRows(tree);

  for (const [heading, members] of headings) {
    heading.node = toPlainWhenFlat({
      children: toNodes(members, ATTRIBUTE_PREFIX),
      label: heading.name,
      value: `heading:${heading.name}`,
    });
  }

  const items = toNodes(rows, ATTRIBUTE_PREFIX);
  const { ranks, sections } = toSections(offered, attributes);
  const options = catalog.metrics ?? [];
  const measured = new Map<string, Pick<QueryCatalogOption, "icon" | "name">>();

  for (const slug of metrics) {
    measured.set(
      `${METRIC_PREFIX}${slug}`,
      findOption(options, slug) ?? { name: slug },
    );
  }

  if (options.length > 0) {
    items.push(
      toPlainWhenFlat({
        children: toNodes(options, METRIC_PREFIX),
        label: "Metrics",
        note: "Worked out for each group.",
        value: "metrics",
      }),
    );
  }

  const chosen = [...sections.values(), measured];
  const values = chosen.flatMap((section) => [...section.keys()]);

  return { chosen, items, ranks, values };
}

// 🔏 Private Functions

/**
 * The menu's options as first met: one standing for each heading, over its
 * members, and the rest at the top.
 */
function toRows(attributes: readonly QueryAttributeRow[]): {
  headings: Map<QueryCatalogNodeOption, QueryCatalogNodeOption[]>;
  rows: QueryCatalogNodeOption[];
} {
  const found = new Map<string, QueryCatalogNodeOption>();
  const headings = new Map<QueryCatalogNodeOption, QueryCatalogNodeOption[]>();
  const rows: QueryCatalogNodeOption[] = [];

  for (const attribute of attributes) {
    const name = attribute.select?.heading;

    if (name === undefined) {
      rows.push(attribute);
      continue;
    }

    const heading = found.get(name) ?? { name, slug: name };

    if (!found.has(name)) {
      found.set(name, heading);
      rows.push(heading);
    }

    headings.set(heading, [...(headings.get(heading) ?? []), attribute]);
  }

  return { headings, rows };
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
  sections: Map<
    string | undefined,
    Map<string, Pick<QueryCatalogOption, "icon" | "name">>
  >;
} {
  const found = new Map<string, QueryAttribute>();
  const ranks = new Map<string, number>();
  const sections = new Map<
    string | undefined,
    Map<string, Pick<QueryCatalogOption, "icon" | "name">>
  >();

  for (const attribute of attributes) {
    const heading = attribute.select?.heading;

    if (!sections.has(heading)) sections.set(heading, new Map());

    found.set(attribute.slug, attribute);
    ranks.set(attribute.slug, [...sections.keys()].indexOf(heading));
  }

  for (const slug of selected) {
    const attribute = found.get(slug);
    const heading = attribute?.select?.heading;
    const chosen =
      sections.get(heading) ??
      new Map<string, Pick<QueryCatalogOption, "icon" | "name">>();

    sections.set(
      heading,
      chosen.set(`${ATTRIBUTE_PREFIX}${slug}`, attribute ?? { name: slug }),
    );
  }

  return { ranks, sections };
}
