import {
  toNodes,
  toPlainWhenFlat,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { findOption } from "../../query-bar.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "../../query-bar.types";
import type { SelectKind, SelectMenu } from "./select-strip.types";

// 🌎 Public Functions

/** The menu of what can be selected; metrics only when the catalog holds some. */
export function toSelectMenu(
  catalog: QueryCatalog,
  selecting: QueryState["selecting"],
): SelectMenu {
  const { fields = [], metrics = [], tags = [] } = selecting ?? {};
  const kinds = [
    {
      key: "fields",
      label: "Fields",
      options: catalog.fields,
      prefix: "field:",
      slugs: fields,
    },
    {
      key: "tags",
      label: "Tags",
      options: catalog.tags,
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
      menu.items.push(
        toPlainWhenFlat({
          ...rest,
          children: toNodes(options, prefix),
          label,
          value: key,
        }),
      );
    }

    const chosen = new Map<
      string,
      Pick<QueryCatalogOption, "icon" | "name" | "title">
    >();
    const kind = { chosen, key, prefix } satisfies SelectKind;

    for (const slug of slugs) {
      kind.chosen.set(
        `${prefix}${slug}`,
        findOption(options, slug) ?? { name: slug },
      );
    }

    menu.kinds.push(kind);
    menu.values.push(...kind.chosen.keys());
  }

  return menu;
}

// 🔏 Private Functions
