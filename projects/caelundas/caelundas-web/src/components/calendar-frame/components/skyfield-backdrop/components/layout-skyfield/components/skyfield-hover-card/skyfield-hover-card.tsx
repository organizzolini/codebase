import { useContext } from "react";

import { CalendarSymbolsContext } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/event-glyphs";
import { EventCard } from "../../../../../../../layouts/components/event-card/event-card";
import { splitEventLabelSymbols } from "../../../../hooks/use-skyfield-camera/skyfield-symbols.utilities";
import { formatSkyfieldHoverCard } from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { SkyfieldHoverAttributes } from "./components/skyfield-hover-attributes/skyfield-hover-attributes";
import { useSkyfieldAspectEvent } from "./hooks/use-skyfield-aspect-event/use-skyfield-aspect-event";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
} from "../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldHoveredAspect,
  SkyfieldHoveredStar,
} from "../../hooks/use-skyfield-explorer/use-skyfield-explorer.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The hovered constellation, star, aspect, or celestial body and cursor position.
 */
export interface SkyfieldHoverCardProperties {
  aspect?: SkyfieldHoveredAspect | undefined;
  body?: SkyfieldBodyDetail | undefined;
  className?: string;
  constellation?: SkyfieldConstellationDetail | undefined;
  star?: SkyfieldHoveredStar | undefined;
  timeMs?: number | undefined;
  timeZone?: string | undefined;
  x: number;
  y: number;
}

// 🧩 Component

/**
 * Renders an event-style floating hover card for an aspect, constellation, star, or celestial body on the skyfield.
 */
export function SkyfieldHoverCard(
  properties: Readonly<SkyfieldHoverCardProperties>,
): ReactNode {
  const {
    aspect,
    body,
    className = "pointer-events-none fixed z-50",
    constellation,
    star,
    timeMs,
    timeZone,
    x,
    y,
  } = properties;

  // 🪝 Hooks
  const symbols = useContext(CalendarSymbolsContext);
  const { event: aspectEvent, position: aspectPosition } =
    useSkyfieldAspectEvent({ aspect, timeMs, timeZone, x, y });

  // 🏗 Setup
  const card = formatSkyfieldHoverCard({ body, constellation, star, x, y });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (aspectEvent !== undefined) {
    return (
      <div
        className={className}
        data-testid="skyfield-hover-card"
        style={aspectPosition}
      >
        <div className="bg-popover text-popover-foreground border-border flex max-w-xs flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-xs shadow-md">
          <EventCard
            className="flex flex-col items-start gap-0.5"
            event={aspectEvent}
          />
        </div>
      </div>
    );
  }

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
        <div className="flex flex-wrap items-center gap-1.5">
          {card.glyph === undefined ? null : (
            <span
              className="inline-flex items-center gap-0.5 text-base leading-none"
              data-testid="skyfield-hover-card-symbol"
              style={{ color: card.glyphColor }}
            >
              {symbols === "glyphs" ? (
                <EventGlyphs
                  className="inline-flex items-center gap-0.5"
                  glyphs={card.glyph}
                  name={card.title}
                />
              ) : (
                card.glyph
              )}
            </span>
          )}
          <span className="text-sm font-medium">{card.title}</span>
          {card.tags.map((tag) => {
            const { label, symbols: tagSymbols } = splitEventLabelSymbols(tag);

            return (
              <span
                key={tag}
                className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px]"
              >
                {tagSymbols === "" ? null : symbols === "glyphs" ? (
                  <EventGlyphs
                    className="inline-flex items-center gap-0.5 text-[1.2em] leading-none"
                    glyphs={tagSymbols}
                    name={label}
                  />
                ) : (
                  <span>{tagSymbols}</span>
                )}
                <span>{label}</span>
              </span>
            );
          })}
        </div>
        <SkyfieldHoverAttributes attributes={card.attributes} />
        <span className="opacity-80">{card.lineOne}</span>
        <span className="opacity-70 empty:hidden">{card.lineTwo}</span>
        <span className="text-muted-foreground text-[11px] empty:hidden">
          {card.footer}
        </span>
        <div className="mt-1 flex max-h-32 flex-wrap gap-1 overflow-y-auto empty:hidden">
          {card.stars.map((entry) => (
            <span
              key={entry.hipparcosNumber}
              className="bg-secondary text-secondary-foreground rounded px-1.5 py-0.5 text-[10px]"
            >
              {entry.name ?? `HIP ${String(entry.hipparcosNumber)}`} (
              {entry.magnitude.toFixed(1)})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
