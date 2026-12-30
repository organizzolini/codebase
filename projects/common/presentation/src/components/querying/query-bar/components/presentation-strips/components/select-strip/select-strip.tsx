import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useListOptions } from "../../../../../query-strip/hooks/use-list-options/use-list-options";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { STRIP_ICONS, STRIP_MENUS } from "../../../../query-bar.constants";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useSelectMenu } from "./hooks/use-select-menu/use-select-menu";

import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the select strip: the attributes each item returns, and the metrics each group does.
 */
export function SelectStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, className, icon = STRIP_ICONS.select } = properties;

  // 🪝 Hooks
  const attributeIndex = useAttributeIndex();
  const { findOption } = useQueryCatalog();
  const { toListOptions } = useListOptions();
  const { toNodes, toReplaceMenu } = useMenuNodes();
  const { toSelectMenu, toSharedChoices } = useSelectMenu();

  // 🏗 Setup
  const {
    chosen,
    items,
    limit,
    onValueChange: handleChange,
    values,
  } = toSelectMenu(
    { ...properties, findOption, toNodes },
    toSharedChoices(catalog, attributeIndex),
  );

  // 💪 Handlers
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const section of chosen) {
    const own = [...section.keys()];

    for (const [current, { icon: drawn, name, title }] of section) {
      // A pick moves among its own heading's, since headings are listed in turn.
      const handleMove = (next: readonly string[]): void => {
        handleChange([
          ...values.filter((entry) => !section.has(entry)),
          ...next,
        ]);
      };
      const moves = toListOptions(own, own.indexOf(current), handleMove);

      const listed = toListOptions(
        values,
        values.indexOf(current),
        handleChange,
      );

      facets.push({
        actions: { strip: "select" },
        icon: drawn,
        key: current,
        label: name,
        menu: toReplaceMenu(items, { current, picked: values }, (next) => {
          handleChange([
            ...new Set(
              values.map((entry) => (entry === current ? next : entry)),
            ),
          ]);
        }),
        options: {
          ...listed,
          onMoveLeft: moves.onMoveLeft,
          onMoveRight: moves.onMoveRight,
          onRemove:
            catalog.requiresSelect === true && values.length === 1
              ? undefined
              : listed.onRemove,
        },
        title,
      });
    }
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // The catalog may mark nothing as selectable.
  return !properties.facets && items.length === 0 ? null : (
    <QueryStrip
      added={properties.facets}
      className={className}
      menus={{ ...STRIP_MENUS.select, ...properties.menus }}
      model={{
        facets,
        icon,
        menu: {
          items,
          limit,
          multiple: true,
          onValueChange: handleChange,
          value: values,
        },
        title: "Select",
      }}
      renderInPlace={properties.renderInPlace}
    />
  );
}
