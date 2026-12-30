import { QUERY_MENU_LOADING_REASON } from "../../../../../../../query-menu-tree/query-menu-tree.constants";
import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "../../select-strip.constants";

import type { UseQueryCatalogResult } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type { QueryMenuNode } from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
  QueryCatalogNodeOption,
} from "../../../../../../query-bar.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type {
  PickLook,
  SelectChoices,
  SelectMenu,
  SelectRow,
} from "../../select-strip.types";
import type { UseSelectMenuResult } from "./use-select-menu.types";

// 🧩 Hook

/**
 * Builds the Select strip's menu and the choices it shares.
 */
export function useSelectMenu(): UseSelectMenuResult {
  // 🪝 Hooks

  // 🏗 Setup

  // ♻️ Lifecycle

  // 🎁 Result
  return { toSelectMenu, toSharedChoices };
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

/** The menu's rows below the attributes: the metrics, and that the rest is loading. */
function toLastNodes(
  { isLoading, metrics = [] }: QueryCatalog,
  toNodes: UseMenuNodesResult["toNodes"],
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  if (metrics.length > 0) {
    nodes.push({
      children: toNodes(metrics, METRIC_PREFIX),
      label: "Metrics",
      note: "Worked out for each group.",
      value: "metrics",
    });
  }

  if (isLoading === true) {
    nodes.push({
      disabled: true,
      label: QUERY_MENU_LOADING_REASON,
      value: "loading",
    });
  }

  return nodes;
}

/**
 * The menu's options as first met: one standing for each heading, over its
 * members, and the rest at the top.
 */
function toRows(attributes: readonly SelectRow[]): {
  headings: Map<QueryCatalogNodeOption, QueryCatalogNodeOption[]>;
  rows: QueryCatalogNodeOption[];
} {
  const found = new Map<string, QueryCatalogNodeOption>();
  const headings = new Map<QueryCatalogNodeOption, QueryCatalogNodeOption[]>();
  const rows: QueryCatalogNodeOption[] = [];

  for (const attribute of attributes) {
    const name = attribute.heading;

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
  { offered }: SelectChoices,
  selected: readonly string[],
): {
  ranks: Map<string, number>;
  sections: Map<string | undefined, Map<string, PickLook>>;
} {
  const found = new Map<string, SelectRow>();
  const ranks = new Map<string, number>();
  const sections = new Map<string | undefined, Map<string, PickLook>>();

  for (const attribute of offered) {
    const heading = attribute.heading;

    if (!sections.has(heading)) sections.set(heading, new Map());

    found.set(attribute.slug, attribute);
    ranks.set(attribute.slug, [...sections.keys()].indexOf(heading));
  }

  for (const slug of selected) {
    const attribute = found.get(slug);
    const heading = attribute?.heading;
    const chosen = sections.get(heading) ?? new Map<string, PickLook>();

    sections.set(
      heading,
      chosen.set(`${ATTRIBUTE_PREFIX}${slug}`, attribute ?? { name: slug }),
    );
  }

  return { ranks, sections };
}

/** The menu of what can be selected; metrics only when the catalog holds some. */
function toSelectMenu(
  {
    catalog,
    findOption,
    onChange,
    toNodes,
    value,
  }: Readonly<
    Pick<QueryBarStripProperties, "catalog" | "onChange" | "value"> & {
      findOption: UseQueryCatalogResult["findOption"];
      toNodes: UseMenuNodesResult["toNodes"];
    }
  >,
  choices: SelectChoices,
): SelectMenu {
  const { attributes = [], metrics = [] } = value.selecting ?? {};
  const { headings, rows } = toRows(choices.tree);

  for (const [heading, members] of headings) {
    heading.node = {
      children: toNodes(members, ATTRIBUTE_PREFIX),
      label: heading.name,
      value: `heading:${heading.name}`,
    };
  }

  const items = [
    ...toNodes(rows, ATTRIBUTE_PREFIX),
    ...toLastNodes(catalog, toNodes),
  ];
  const { ranks, sections } = toSections(choices, attributes);
  const {
    limits: { selectingAttributes: maximum } = {},
    metrics: options = [],
  } = catalog;
  const measured = new Map<string, PickLook>();

  for (const slug of metrics) {
    measured.set(
      `${METRIC_PREFIX}${slug}`,
      findOption(options, slug) ?? { name: slug },
    );
  }

  const chosen = [...sections.values(), measured];
  const values = chosen.flatMap((section) => [...section.keys()]);

  // Empty lists select nothing, where no selection selects everything.
  // Selecting keeps the page, so this needs no `setSlice`.
  const onValueChange = (next: readonly string[]): void => {
    if (catalog.requiresSelect === true && next.length === 0) return;

    const picked: string[] = [];
    const measures: string[] = [];

    for (const entry of next) {
      if (entry.startsWith(ATTRIBUTE_PREFIX)) {
        picked.push(entry.slice(ATTRIBUTE_PREFIX.length));
      } else if (entry.startsWith(METRIC_PREFIX)) {
        measures.push(entry.slice(METRIC_PREFIX.length));
      }
    }

    // A heading at a time, as the facets list them.
    const ranked: string[][] = [];

    for (const slug of picked) {
      (ranked[ranks.get(slug) ?? 0] ??= []).push(slug);
    }

    onChange({
      ...value,
      selecting: {
        attributes: ranked.flat(),
        ...(measures.length === 0 ? {} : { metrics: measures }),
      },
    });
  };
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
    onValueChange,
    values,
  };
}

/** The selectable, under their root's name. One not itself selectable is a branch picking its values. */
function toSharedChoices(
  catalog: QueryCatalog,
  {
    toChildren,
    toReferences,
  }: Pick<UseAttributeIndexResult, "toChildren" | "toReferences">,
): SelectChoices {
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
