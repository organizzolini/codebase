import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "../../select-strip.constants";
import type {
  AnyCatalogStripProperties,
  AnyQueryCatalog,
  QueryAttribute,
  QueryAttributeRow,
  QueryCatalogNodeOption,
  QueryPickLook,
} from "../../../../../../query-bar.types";
import type {
  SelectChoices,
  SelectLists,
  SelectMenu,
} from "../../select-strip.types";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributeRows } from "../../../../../attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows";
import type { UseQueryCatalogResult } from "../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseAttributeRowsResult } from "../../../../../attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows.types";
import { useCallback } from "react";
import type { UseSelectMenuResult } from "./use-select-menu.types";

// 🧩 Hook

/**
 * DOC:use-select-menu
 */
export function useSelectMenu(): UseSelectMenuResult {
  // 🪝 Hooks
  const { findOption, isAttributeCatalog, listOffered } = useQueryCatalog();
  const { toNodes, toPlainWhenFlat } = useMenuNodes();
  const { toChildren } = useAttributeIndex();
  const { toReferences } = useAttributeRows();

  // 🏗 Setup

  // 💪 Handlers
  const toOptionChoices = useCallback(
    (
      attributes: readonly QueryAttribute[],
      rows: readonly QueryAttributeRow[],
    ): SelectChoices => toOptionChoicesUsing(listOffered, attributes, rows),
    [listOffered],
  );
  const toSelectMenu = useCallback(
    (
      options: Readonly<
        Pick<AnyCatalogStripProperties, "catalog" | "onChange" | "value">
      >,
      choices: SelectChoices,
    ): SelectMenu =>
      toSelectMenuUsing(findOption, toNodes, toPlainWhenFlat, options, choices),
    [findOption, toNodes, toPlainWhenFlat],
  );
  const toSharedChoices = useCallback(
    (catalog: AnyQueryCatalog): SelectChoices | undefined =>
      toSharedChoicesUsing(
        isAttributeCatalog,
        toChildren,
        toReferences,
        catalog,
      ),
    [isAttributeCatalog, toChildren, toReferences],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toOptionChoices, toSelectMenu, toSharedChoices };
}

// 🔏 Private Functions

/** What an old catalog offers, its rows already nested by parents. */
function toOptionChoicesUsing(
  listOffered: UseQueryCatalogResult["listOffered"],
  attributes: readonly QueryAttribute[],
  rows: readonly QueryAttributeRow[],
): SelectChoices {
  const offered = listOffered(attributes, "select");
  // An attribute no strip offers is there to name a pick.
  const named = attributes.filter(({ strips }) => strips.length === 0);

  return { isShared: false, named, offered, tree: rows };
}

/** The menu of what can be selected; metrics only when the catalog holds some. */
function toSelectMenuUsing(
  findOption: UseQueryCatalogResult["findOption"],
  toNodes: UseMenuNodesResult["toNodes"],
  toPlainWhenFlat: UseMenuNodesResult["toPlainWhenFlat"],
  {
    catalog,
    onChange,
    value,
  }: Readonly<
    Pick<AnyCatalogStripProperties, "catalog" | "onChange" | "value">
  >,
  choices: SelectChoices,
): SelectMenu {
  const { attributes = [], metrics = [] } = value.selecting ?? {};
  const { headings, rows } = toRows(choices.tree);

  for (const [heading, members] of headings) {
    heading.node = toPlainWhenFlat({
      children: toNodes(members, ATTRIBUTE_PREFIX),
      label: heading.name,
      value: `heading:${heading.name}`,
    });
  }

  const items = toNodes(rows, ATTRIBUTE_PREFIX);
  const { ranks, sections } = toSections(choices, attributes);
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

/**
 * The shared shape's selectable, under their root's name. One not itself
 * selectable is a branch picking its values.
 */
function toSharedChoicesUsing(
  isAttributeCatalog: UseQueryCatalogResult["isAttributeCatalog"],
  toChildren: UseAttributeIndexResult["toChildren"],
  toReferences: UseAttributeRowsResult["toReferences"],
  catalog: AnyQueryCatalog,
): SelectChoices | undefined {
  if (!isAttributeCatalog(catalog)) return undefined;

  const children = toChildren(catalog.attributes);
  const lists: SelectLists = { offered: [], tree: [] };

  for (const root of catalog.attributes) {
    if (root.parents?.length) continue;

    const beneath = children.get(root.slug);
    const select = beneath && { heading: root.name };

    for (const attribute of beneath ?? [root]) {
      const nested: QueryAttributeRow[] = [];

      for (const value of (beneath && children.get(attribute.slug)) ?? []) {
        if (value.isSelectable !== true) continue;

        nested.push({
          disabled: value.isDisabled,
          links: toReferences(value),
          name: value.name,
          note: value.note,
          select,
          slug: value.slug,
        });
      }

      addChoice(lists, {
        isSelectable: attribute.isSelectable === true,
        nested,
        row: {
          disabled: attribute.isDisabled,
          links: toReferences(attribute),
          name: attribute.name,
          note: attribute.note,
          select,
          slug: attribute.slug,
        },
      });
    }
  }

  return { isShared: true, named: [], ...lists };
}

/** Lists one attribute, with its selectable values beneath it. */
function addChoice(
  { offered, tree }: SelectLists,
  {
    isSelectable,
    nested,
    row,
  }: {
    isSelectable: boolean;
    nested: QueryAttributeRow[];
    row: QueryAttributeRow;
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
  { named, offered }: SelectChoices,
  selected: readonly string[],
): {
  ranks: Map<string, number>;
  sections: Map<string | undefined, Map<string, QueryPickLook>>;
} {
  const found = new Map<string, QueryAttributeRow>();
  const ranks = new Map<string, number>();
  const sections = new Map<string | undefined, Map<string, QueryPickLook>>();

  for (const attribute of named) found.set(attribute.slug, attribute);

  for (const attribute of offered) {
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
