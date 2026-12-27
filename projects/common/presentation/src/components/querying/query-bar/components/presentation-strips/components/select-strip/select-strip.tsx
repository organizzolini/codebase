import { ListChecks } from "lucide-react";

import { QueryStrip } from "../../../../../query-strip/query-strip";

import { ATTRIBUTE_PREFIX } from "./select-strip.constants";

import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type {
  AnyCatalogStripProperties,
  QueryAttribute,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";
import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useQueryCatalog } from "../../../../hooks/use-query-catalog/use-query-catalog";
import { useListOptions } from "../../../../../query-strip/hooks/use-list-options/use-list-options";
import { useSelectMenu } from "./hooks/use-select-menu/use-select-menu";

// 🧩 Component

/**
 * Renders the select strip: the attributes each item returns, and the metrics each group does.
 */
export function SelectStrip(
  properties: Readonly<AnyCatalogStripProperties>,
): ReactNode {
  const { catalog, className, icon = ListChecks } = properties;

  // 🪝 Hooks
  const { toAttributeTree, toReplaceMenu } = useMenuNodes();
  const { toFold } = useQueryCatalog();
  const { toListOptions } = useListOptions();
  const { toOptionChoices, toSelectMenu, toSharedChoices } = useSelectMenu();

  // 🏗 Setup
  const withStrips: QueryAttribute[] = [];

  // Only an old attribute nests its rows by parents.
  for (const attribute of catalog.attributes) {
    if ("strips" in attribute) withStrips.push(attribute);
  }

  const choices =
    toSharedChoices(catalog) ??
    toOptionChoices(
      withStrips,
      toAttributeTree(withStrips, "select", ATTRIBUTE_PREFIX).rows,
    );
  const {
    chosen,
    items,
    limit,
    onValueChange: handleChange,
    values,
  } = toSelectMenu(properties, choices);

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

      const handleReplace = (next: string): void => {
        handleChange([
          ...new Set(values.map((entry) => (entry === current ? next : entry))),
        ]);
      };

      facets.push({
        actions: { strip: "select" },
        icon: drawn,
        key: current,
        label: name,
        menu: toReplaceMenu(items, { current, picked: values }, handleReplace),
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
  // The shared attributes may mark none as selectable.
  return choices.isShared && !properties.facets && items.length === 0 ? null : (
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
          limit,
          multiple: true,
          onValueChange: handleChange,
          value: values,
          verb: "Select",
        },
        title: "Select",
      }}
      renderInPlace={properties.renderInPlace}
    />
  );
}
