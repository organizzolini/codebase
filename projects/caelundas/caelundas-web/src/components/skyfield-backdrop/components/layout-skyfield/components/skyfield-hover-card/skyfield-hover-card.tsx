import { formatSkyfieldHoverCard } from "../../../../hooks/use-skyfield/skyfield-details.utilities";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
} from "../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldHoveredStar } from "../../hooks/use-skyfield-explorer/use-skyfield-explorer.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The hovered constellation, star, or celestial body and cursor position.
 */
export interface SkyfieldHoverCardProperties {
  body?: SkyfieldBodyDetail | undefined;
  className?: string;
  constellation?: SkyfieldConstellationDetail | undefined;
  star?: SkyfieldHoveredStar | undefined;
  x: number;
  y: number;
}

// 🧩 Component

/**
 * Renders an event-style floating hover card for a constellation, star, or celestial body on the skyfield.
 */
export function SkyfieldHoverCard(
  properties: Readonly<SkyfieldHoverCardProperties>,
): ReactNode {
  const {
    body,
    className = "pointer-events-none fixed z-50",
    constellation,
    star,
    x,
    y,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const card = formatSkyfieldHoverCard({ body, constellation, star, x, y });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (card === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skyfield-hover-card"
      style={{ left: card.left, top: card.top }}
    >
      {star === undefined ? null : (
        <span
          aria-hidden="true"
          className="border-primary/80 pointer-events-none fixed size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{ left: star.screenX, top: star.screenY }}
        />
      )}
      <div className="bg-popover text-popover-foreground border-border flex max-w-xs flex-col items-start gap-1 rounded-md border px-3 py-2 text-xs shadow-md">
        <div className="flex items-center gap-1.5">
          {card.glyph === undefined ? null : (
            <span
              className="text-base leading-none"
              style={{ color: card.glyphColor }}
            >
              {card.glyph}
            </span>
          )}
          <span className="text-sm font-medium">{card.title}</span>
          {card.tags.map((tag) => (
            <span
              key={tag}
              className="bg-secondary text-secondary-foreground rounded px-1.5 py-0.5 font-mono text-[10px]"
            >
              {tag}
            </span>
          ))}
        </div>
        <span className="opacity-80">{card.lineOne}</span>
        {card.lineTwo === undefined ? null : (
          <span className="opacity-70">{card.lineTwo}</span>
        )}
        {card.footer === undefined ? null : (
          <span className="text-muted-foreground text-[11px]">
            {card.footer}
          </span>
        )}
        {card.stars.length > 0 ? (
          <div className="mt-1 flex max-h-32 flex-wrap gap-1 overflow-y-auto">
            {card.stars.map((entry) => (
              <span
                key={entry.hipparcosNumber}
                className="bg-secondary text-secondary-foreground rounded px-1.5 py-0.5 text-[10px]"
              >
                HIP {entry.hipparcosNumber} ({entry.magnitude.toFixed(1)})
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
