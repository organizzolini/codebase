import { AttributeIconsContext } from "../../../attribute-lead/attribute-lead-icons.constants";

import { useAttributeIcons } from "./hooks/use-attribute-icons/use-attribute-icons";

import type { ValuedAttribute } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The attributes whose icons, and whose values' icons, the pills beneath draw. */
export interface AttributeIconsProviderProperties {
  children?: ReactNode;
  className?: string;
  valuedAttributes: readonly ValuedAttribute[];
}

// 🧩 Component

/**
 * Passes each attribute's icon, read once from the attributes, to every pill beneath it, so no view threads them through.
 */
export function AttributeIconsProvider(
  properties: Readonly<AttributeIconsProviderProperties>,
): ReactNode {
  const { children, className, valuedAttributes } = properties;

  // 🪝 Hooks
  const { icons } = useAttributeIcons(valuedAttributes);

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
