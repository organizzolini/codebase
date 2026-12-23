import { ListChecks } from "lucide-react";

import { toReplaceMenu } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { toFold, toListOptions } from "../../query-bar.utilities";

import { toSelectMenu } from "./select-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarFacetStripProperties } from "../../query-bar.types";
import type { SelectKind } from "./select-strip.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the select strip: the fields and tags each item returns, and the metrics each group does.
 */
export function SelectStrip(
  properties: Readonly<QueryBarFacetStripProperties>,
): ReactNode {
  const { catalog, className, icon = ListChecks, onChange, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { items, kinds, values } = toSelectMenu(catalog, value.selecting);

  // 💪 Handlers
  // Empty lists select nothing, where no selection selects everything.
  // Selecting keeps the page, so this needs no `setSlice`.
  const handleChange = (next: readonly string[]): void => {
    const picked: Record<SelectKind["key"], string[]> = {
      fields: [],
      metrics: [],
      tags: [],
    };

    for (const entry of next) {
      for (const { key, prefix } of kinds) {
        if (entry.startsWith(prefix)) {
          picked[key].push(entry.slice(prefix.length));
        }
      }
    }

    const { metrics, ...selecting } = picked;

    onChange({
      ...value,
      selecting: {
        ...selecting,
        ...(metrics.length === 0 ? {} : { metrics }),
      },
    });
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { chosen } of kinds) {
    const own = [...chosen.keys()];
    const others = values.filter((entry) => !chosen.has(entry));

    for (const [current, { icon: drawn, name, title }] of chosen) {
      // A pick moves among its own kind, since the kinds are listed in turn.
      const moves = toListOptions(own, own.indexOf(current), (next) => {
        handleChange([...others, ...next]);
      });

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
          ...toListOptions(values, values.indexOf(current), handleChange),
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
