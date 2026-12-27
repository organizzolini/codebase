import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "../../select-strip.constants";

import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type {
  QueryBarStripProperties,
  QueryCatalogNodeOption,
  QueryCatalogOption,
} from "../../../../../../query-bar.types";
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

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toSelectMenu };
}

// 🔏 Private Functions

/** The option with a slug, at any depth. */
function findOption(
  options: readonly QueryCatalogOption[],
  slug: string,
): QueryCatalogOption | undefined {
  const pending = [...options];

  for (const option of pending) {
    if (option.slug === slug) return option;

    pending.push(...(option.children ?? []));
  }

  return undefined;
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
    onChange,
    toNodes,
    value,
  }: Readonly<
    Pick<QueryBarStripProperties, "catalog" | "onChange" | "value"> & {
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

  const items = toNodes(rows, ATTRIBUTE_PREFIX);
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

  if (options.length > 0) {
    items.push({
      children: toNodes(options, METRIC_PREFIX),
      label: "Metrics",
      note: "Worked out for each group.",
      value: "metrics",
    });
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
