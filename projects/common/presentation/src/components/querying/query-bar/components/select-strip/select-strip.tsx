import { ListChecks } from "lucide-react";

import {
  toAttributeTree,
  toReplaceMenu,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { toListOptions } from "../../../query-strip/query-strip.utilities";
import { toFold } from "../../query-bar.utilities";

import { ATTRIBUTE_PREFIX, METRIC_PREFIX } from "./select-strip.constants";
import { toSelectMenu } from "./select-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarFacetStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the select strip: the attributes each item returns, and the metrics each group does.
 */
export function SelectStrip(
  properties: Readonly<QueryBarFacetStripProperties>,
): ReactNode {
  const { catalog, className, icon = ListChecks, onChange, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { chosen, items, ranks, values } = toSelectMenu(
    catalog,
    value.selecting,
    toAttributeTree(catalog.attributes, "select", ATTRIBUTE_PREFIX).rows,
  );

  // 💪 Handlers
  // Empty lists select nothing, where no selection selects everything.
  // Selecting keeps the page, so this needs no `setSlice`.
  const handleChange = (next: readonly string[]): void => {
    if (catalog.requiresSelect === true && next.length === 0) return;

    const attributes: string[] = [];
    const metrics: string[] = [];

    for (const entry of next) {
      if (entry.startsWith(ATTRIBUTE_PREFIX)) {
        attributes.push(entry.slice(ATTRIBUTE_PREFIX.length));
      } else if (entry.startsWith(METRIC_PREFIX)) {
        metrics.push(entry.slice(METRIC_PREFIX.length));
      }
    }

    // A heading at a time, as the facets list them.
    const ranked: string[][] = [];

    for (const slug of attributes) {
      (ranked[ranks.get(slug) ?? 0] ??= []).push(slug);
    }

    onChange({
      ...value,
      selecting: {
        attributes: ranked.flat(),
        ...(metrics.length === 0 ? {} : { metrics }),
      },
    });
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const section of chosen) {
    const own = [...section.keys()];

    for (const [current, { icon: drawn, name, title }] of section) {
      // A pick moves among its own heading's, since headings are listed in turn.
      const moves = toListOptions(own, own.indexOf(current), (next) => {
        const others = values.filter((entry) => !section.has(entry));

        handleChange([...others, ...next]);
      });

      const listed = toListOptions(
        values,
        values.indexOf(current),
        handleChange,
      );

      facets.push({
        icon: drawn,
        key: current,
        label: name,
        menu: toReplaceMenu(
          items,
          {
            bulk: properties.bulkFacets
              ? {
                  relations: { onValueChange: handleChange, value: values },
                  verb: "Select",
                }
              : undefined,
            current,
            picked: values,
          },
          (next) => {
            const replaced = values.map((entry) =>
              entry === current ? next : entry,
            );

            handleChange([...new Set(replaced)]);
          },
        ),
        options: {
          ...listed,
          onRemove:
            catalog.requiresSelect === true && values.length === 1
              ? undefined
              : listed.onRemove,
          onMoveLeft: moves.onMoveLeft,
          onMoveRight: moves.onMoveRight,
        },
        title,
      });
    }
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      className={className}
      fold={toFold(properties, "select")}
      menus={properties.menus}
      model={{
        facets,
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handleChange,
          value: values,
          verb: "Select",
        },
        title: "Select",
      }}
    />
  );
}
