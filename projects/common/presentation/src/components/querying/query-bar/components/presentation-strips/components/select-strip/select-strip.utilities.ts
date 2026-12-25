import {
  toNodes,
  toPlainWhenFlat,
} from "../../../../../query-menu-nodes/query-menu-nodes.utilities";
import { findOption, listOffered } from "../../../../query-bar.utilities";

import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "./select-strip.constants";

import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryCatalog,
  QueryCatalogNodeOption,
  QueryPickLook,
  QueryState,
} from "../../../../query-bar.types";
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
  const { ranks, sections } = toSections(
    offered,
    attributes,
    catalog.attributes,
  );
  const {
    limits: { selectingAttributes: maximum } = {},
    metrics: options = [],
  } = catalog;
  const measured = new Map<string, QueryPickLook>();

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

  return {
    chosen,
    items,
    limit:
      maximum === undefined
        ? undefined
        : {
            // Metrics are not counted.
            blocks: (added) => {
              const more = added.filter((entry) =>
                entry.startsWith(ATTRIBUTE_PREFIX),
              ).length;

              return more > 0 && attributes.length + more > maximum;
            },
            reason: `Most this selection takes: attributes ${maximum}.`,
          },
    ranks,
    values,
  };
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
 * attribute's heading comes. One not offered has no heading.
 */
function toSections(
  attributes: readonly QueryAttribute[],
  selected: readonly string[],
  known: readonly QueryAttribute[],
): {
  ranks: Map<string, number>;
  sections: Map<string | undefined, Map<string, QueryPickLook>>;
} {
  const found = new Map<string, QueryAttribute>();
  const ranks = new Map<string, number>();
  const sections = new Map<string | undefined, Map<string, QueryPickLook>>();

  // An attribute no strip offers is there to name a pick.
  for (const attribute of known) {
    if (attribute.strips.length === 0) found.set(attribute.slug, attribute);
  }

  for (const attribute of attributes) {
    const heading = attribute.select?.heading;

    if (!sections.has(heading)) sections.set(heading, new Map());

    found.set(attribute.slug, attribute);
    ranks.set(attribute.slug, [...sections.keys()].indexOf(heading));
  }

  for (const slug of selected) {
    const attribute = found.get(slug);
    const heading = attribute?.select?.heading;
    const chosen = sections.get(heading) ?? new Map<string, QueryPickLook>();

    sections.set(
      heading,
      chosen.set(`${ATTRIBUTE_PREFIX}${slug}`, attribute ?? { name: slug }),
    );
  }

  return { ranks, sections };
}
