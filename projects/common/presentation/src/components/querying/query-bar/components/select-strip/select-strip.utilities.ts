import {
  listOffered,
  nameOf,
  splitSelected,
  toNodes,
} from "../../query-bar.utilities";

import type { QueryCatalog, QueryState } from "../../query-bar.types";
import type { SelectMenu } from "./select-strip.types";

// 🌎 Public Functions

/** The menu of what can be selected; metrics only when the catalog holds some. */
export function toSelectMenu(
  catalog: QueryCatalog,
  selecting: QueryState["selecting"],
): SelectMenu {
  const { attributes = [], metrics = [] } = selecting ?? {};
  const { fields, tags } = splitSelected(catalog.attributes, attributes);
  const offered = listOffered(catalog.attributes, "select");
  const kinds = [
    {
      key: "fields",
      label: "Fields",
      options: offered.filter(({ continuous }) => continuous !== undefined),
      prefix: "field:",
      slugs: fields,
    },
    {
      key: "tags",
      label: "Tags",
      options: offered.filter(({ continuous }) => continuous === undefined),
      prefix: "tag:",
      slugs: tags,
    },
    {
      key: "metrics",
      label: "Metrics",
      note: "Worked out for each group.",
      options: catalog.metrics ?? [],
      prefix: "metric:",
      slugs: metrics,
    },
  ] as const;
  const menu: SelectMenu = { items: [], kinds: [], values: [] };

  for (const { key, label, options, prefix, slugs, ...rest } of kinds) {
    if (key !== "metrics" || options.length > 0) {
      menu.items.push({
        ...rest,
        children: toNodes(options, prefix),
        label,
        value: key,
      });
    }

    const kind = { chosen: new Map<string, string>(), key, prefix };

    for (const slug of slugs) {
      kind.chosen.set(`${prefix}${slug}`, nameOf(options, slug));
    }

    menu.kinds.push(kind);
    menu.values.push(...kind.chosen.keys());
  }

  return menu;
}

// 🔏 Private Functions
