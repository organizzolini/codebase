import type { SkyfieldHoverCardAttribute } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The attributes to name, and their list's classes.
 */
export interface SkyfieldHoverAttributesProperties {
  attributes: readonly SkyfieldHoverCardAttribute[];
  className?: string;
}

// 🧩 Component

/**
 * Names each attribute of a body's outline: its dignity beside a dot of its color, and its phase beside an outline of its shape.
 */
export function SkyfieldHoverAttributes(
  properties: Readonly<SkyfieldHoverAttributesProperties>,
): ReactNode {
  const { attributes, className = "flex flex-col gap-0.5 empty:hidden" } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skyfield-hover-attributes"
    >
      {attributes.map(({ color, points, text }) => (
        <span
          key={text}
          className="flex items-center gap-1.5"
        >
          <svg
            aria-hidden="true"
            className="size-3.5 shrink-0"
            viewBox="-16 -16 32 32"
          >
            {points === undefined ? (
              <circle
                fill={color}
                r="10"
              />
            ) : (
              <polygon
                fill="none"
                points={points}
                stroke="currentColor"
                strokeWidth="3"
              />
            )}
          </svg>
          <span>{text}</span>
        </span>
      ))}
    </div>
  );
}
