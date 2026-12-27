import { useAttributePicks } from "../../../../hooks/use-attribute-picks/use-attribute-picks";
import { useFilterToggle } from "../../../../hooks/use-filter-toggle/use-filter-toggle";
import { useAttributeRows } from "../../../attribute-row/hooks/use-attribute-rows/use-attribute-rows";
import { useAttributePaths } from "../../../attribute-tree/hooks/use-attribute-paths/use-attribute-paths";

import { OptionGroup } from "./components/option-group/option-group";
import { useOptionGroups } from "./hooks/use-option-groups/use-option-groups";

import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeView,
} from "../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The attribute ticked under, the query and what writes it. */
export interface OptionGroupsProperties {
  attribute: Attribute;
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  index: AttributeIndex;
  limits?: QueryCatalogLimits | undefined;
  onChange: (query: QueryState) => void;
  query: QueryState;
  /** The icon a value's slug stands for. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
}

// 🧩 Component

/**
 * Renders an attribute's own values, then each step's ready-made ranges, as rows to tick in named groups that open and shut.
 */
export function OptionGroups(
  properties: Readonly<OptionGroupsProperties>,
): ReactNode {
  const { attribute, className = "flex flex-col", either } = properties;
  const { index, limits, onChange, query, toIcon } = properties;
  const { listPaths } = useAttributePaths();
  const { pickedSlugs } = useAttributePicks();
  const { toggleFilter } = useFilterToggle();
  const { toRows } = useAttributeRows();
  // The values are rows of the menu's own, ticked as its tree ticks them.
  const view: AttributeView = {
    either,
    failed: new Set(),
    index,
    limits,
    loading: new Set(),
    picked: pickedSlugs(index, query, { either, strip: "filter" }),
    places: new Map(),
    query,
    strip: "filter",
  };
  const path = [
    ...attribute.parents.slice(0, 1).map((parent) => parent.slug),
    attribute.slug,
  ];

  // 🪝 Hooks
  const { groups } = useOptionGroups({
    attribute,
    either,
    onChange,
    query,
    values: {
      // 💪 Handlers
      onTick: (slug) => {
        const next = toggleFilter(index, query, {
          either,
          path: [...path, slug],
        });

        if (next !== query) onChange(next);
      },
      rows: toRows(view, listPaths(view, path), []),
      toIcon,
      view,
    },
  });

  // 🏗 Setup

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (groups.length === 0) return null;

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="option-groups"
    >
      {groups.map((group) => (
        <OptionGroup
          key={group.field}
          either={either}
          group={group}
          limits={limits}
          query={query}
        />
      ))}
    </div>
  );
}
