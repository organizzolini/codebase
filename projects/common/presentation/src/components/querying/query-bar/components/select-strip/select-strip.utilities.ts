import {
  toNodes,
  toPlainWhenFlat,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { findOption, listOffered } from "../../query-bar.utilities";

import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "./select-strip.constants";

import type {
  QueryAttribute,
  QueryCatalog,
  QueryCatalogNodeOption,
  QueryState,
} from "../../query-bar.types";
import type { Heading, SelectChoice, SelectMenu } from "./select-strip.types";

// 🌎 Public Functions

/** The menu of what can be selected; metrics only when the catalog holds some. */
export function toSelectMenu(
  catalog: QueryCatalog,
  selecting: QueryState["selecting"],
): SelectMenu {
  const { attributes = [], metrics = [] } = selecting ?? {};
  const offered = listOffered(catalog.attributes, "select");
  const { headings, rows } = toRows(offered);

  // A heading's branch is drawn whole, with its own categories beneath it.
  for (const [heading, { options: beneath, row }] of headings) {
    row.node = toPlainWhenFlat({
      children: toNodes(beneath, ATTRIBUTE_PREFIX),
      label: heading,
      value: `heading:${heading}`,
    });
  }

  const items = toNodes(rows, ATTRIBUTE_PREFIX);
  const { ranks, sections } = toSections(offered, attributes);
  const options = catalog.metrics ?? [];
  const measured = new Map<string, SelectChoice>();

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

/** The menu's rows: one per heading as first met, the rest at the top. */
function toRows(attributes: readonly QueryAttribute[]): {
  headings: Map<string, Heading>;
  rows: QueryCatalogNodeOption[];
} {
  const headings = new Map<string, Heading>();
  const rows: QueryCatalogNodeOption[] = [];

  for (const attribute of attributes) {
    const { note, select } = attribute;
    const option = { ...attribute, note: select?.note ?? note };
    const heading = select?.heading;
    const found = headings.get(heading ?? "");

    if (heading === undefined) {
      rows.push(option);
    } else if (found === undefined) {
      const row = { name: heading, slug: heading };

      headings.set(heading, { options: [option], row });
      rows.push(row);
    } else {
      found.options.push(option);
    }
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
  sections: Map<string | undefined, Map<string, SelectChoice>>;
} {
  const found = new Map<string, QueryAttribute>();
  const ranks = new Map<string, number>();
  const sections = new Map<string | undefined, Map<string, SelectChoice>>();

  for (const attribute of attributes) {
    const heading = attribute.select?.heading;

    if (!sections.has(heading)) sections.set(heading, new Map());

    found.set(attribute.slug, attribute);
    ranks.set(attribute.slug, [...sections.keys()].indexOf(heading));
  }

  for (const slug of selected) {
    const heading = found.get(slug)?.select?.heading;
    const chosen = sections.get(heading) ?? new Map<string, SelectChoice>();
    const choice = found.get(slug) ?? { name: slug };

    sections.set(heading, chosen.set(`${ATTRIBUTE_PREFIX}${slug}`, choice));
  }

  return { ranks, sections };
}
