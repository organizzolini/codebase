import { AttributeIconsContext } from "../../../attribute-lead/attribute-lead-icons.constants";

import { useAttributeIcons } from "./hooks/use-attribute-icons/use-attribute-icons";

import type { FacetFieldsFragment } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The facets whose attributes' icons the pills beneath draw. */
export interface AttributeIconsProviderProperties {
  children?: ReactNode;
  className?: string;
  facets: readonly FacetFieldsFragment[];
}

// 🧩 Component

/**
 * Passes each attribute's icon, read once from the facets, to every pill beneath it, so no view threads them through.
 */
export function AttributeIconsProvider(
  properties: Readonly<AttributeIconsProviderProperties>,
): ReactNode {
  const { children, className, facets } = properties;

  // 🪝 Hooks
  const { icons } = useAttributeIcons(facets);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-icons-provider"
    >
      <AttributeIconsContext value={icons}>{children}</AttributeIconsContext>
    </div>
  );
}
