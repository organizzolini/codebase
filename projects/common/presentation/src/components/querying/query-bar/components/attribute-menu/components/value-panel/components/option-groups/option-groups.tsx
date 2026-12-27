import { OptionGroup } from "./components/option-group/option-group";
import { useOptionGroups } from "./hooks/use-option-groups/use-option-groups";

import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../../../query-bar.types";
import type { Attribute } from "../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The attribute whose ranges are ticked, the query, and what writes it. */
export interface OptionGroupsProperties {
  attribute: Attribute;
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  limits?: QueryCatalogLimits | undefined;
  onChange: (query: QueryState) => void;
  query: QueryState;
}

// 🧩 Component

/**
 * Renders each grouping step's ready-made ranges as rows to tick, under its name, which opens and shuts it where there are several.
 */
export function OptionGroups(
  properties: Readonly<OptionGroupsProperties>,
): ReactNode {
  const { attribute, className = "flex flex-col", either } = properties;
  const { limits, onChange, query } = properties;

  // 🪝 Hooks
  const { groups } = useOptionGroups({ attribute, either, onChange, query });

  // 🏗 Setup

  // 💪 Handlers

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
