import { ListChecks } from "lucide-react";

import { toReplaceMenu } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { toFold, toListOptions } from "../../query-bar.utilities";

import {
  toReordered,
  toSelectItems,
  toSelectPick,
} from "./select-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarFacetStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the select strip: what the results hold, in the order listed.
 */
export function SelectStrip(
  properties: Readonly<QueryBarFacetStripProperties>,
): ReactNode {
  const { catalog, className, icon = ListChecks, onChange, value } = properties;
  const { requiresSelect = false, selects = [] } = catalog;

  // 🪝 Hooks

  // 🏗 Setup
  const items = toSelectItems(selects);
  const values = [...new Set(value.selecting)];
  const isKept = requiresSelect && values.length === 1;

  // 💪 Handlers
  // An empty list selects nothing, where no selection means the default.
  // Selecting keeps the page, so this needs no `setSlice`.
  const handleChange = (next: readonly string[]): void => {
    if (requiresSelect && next.length === 0) return;

    onChange({ ...value, selecting: [...next] });
  };
  const bulk = properties.bulkFacets
    ? {
        relations: { onValueChange: handleChange, value: values },
        verb: "Select",
      }
    : undefined;
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, current] of values.entries()) {
    const { own, ...option } = toSelectPick(catalog, current, values);
    const moves = toListOptions(own, own.indexOf(current), (moved) => {
      handleChange(toReordered(values, moved));
    });
    const listed = toListOptions(values, index, handleChange);

    facets.push({
      icon: option.icon,
      key: current,
      label: option.name,
      menu: toReplaceMenu(items, { bulk, current, picked: values }, (next) => {
        const replaced = values.map((entry) =>
          entry === current ? next : entry,
        );

        handleChange([...new Set(replaced)]);
      }),
      options: {
        onMoveLeft: moves.onMoveLeft,
        onMoveRight: moves.onMoveRight,
        onOnly: listed.onOnly,
        onRemove: isKept ? undefined : listed.onRemove,
      },
      title: option.title,
    });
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
