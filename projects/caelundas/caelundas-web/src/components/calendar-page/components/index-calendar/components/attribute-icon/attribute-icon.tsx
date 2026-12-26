import { DynamicIcon } from "lucide-react/dynamic";

import { useIconName } from "./hooks/use-icon-name/use-icon-name";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * A lucide icon's slug and its classes.
 */
export interface AttributeIconProperties {
  className?: string;
  name: string;
}

// 🧩 Component

/**
 * Draws an attribute's lucide icon by its slug, or nothing when lucide has no icon of that name.
 */
export function AttributeIcon(
  properties: Readonly<AttributeIconProperties>,
): ReactNode {
  const { className = "size-4 shrink-0", name } = properties;

  // 🪝 Hooks
  const { iconName } = useIconName(name);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (iconName === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-icon"
      style={{ display: "contents" }}
    >
      <DynamicIcon
        aria-hidden="true"
        className={className}
        name={iconName}
      />
    </div>
  );
}
