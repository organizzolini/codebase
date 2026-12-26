import { usePill } from "../../hooks/use-pill/use-pill";
import { Pill } from "../pill/pill";

import { useAttributeColors } from "./hooks/use-attribute-colors/use-attribute-colors";

import type { EventAttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * The attributes to draw as pills.
 */
export interface AttributePillsProperties {
  attributes?: readonly EventAttributeFieldsFragment[];
  className?: string;
}

// 🧩 Component

/**
 * Draws each attribute as a pill tinted in its field's color.
 */
export function AttributePills(
  properties: Readonly<AttributePillsProperties>,
): ReactNode {
  const { attributes = [], className } = properties;

  // 🪝 Hooks
  const { getAttributeColor } = useAttributeColors();
  const { getAttributePillProperties } = usePill();

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-pills"
    >
      <ul
        aria-label="Attributes"
        className="flex flex-wrap gap-1"
      >
        {attributes.map((attribute) => (
          <li
            key={attribute.id}
            className="rounded-full border px-1.5 text-[0.65rem] leading-4 whitespace-nowrap"
            data-path={attribute.path}
            style={
              {
                background: `color-mix(in srgb, ${getAttributeColor(attribute)} 18%, transparent)`,
                borderColor: `color-mix(in srgb, ${getAttributeColor(attribute)} 55%, transparent)`,
              } satisfies CSSProperties
            }
          >
            <Pill
              {...getAttributePillProperties(attribute.id, attribute.name)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
