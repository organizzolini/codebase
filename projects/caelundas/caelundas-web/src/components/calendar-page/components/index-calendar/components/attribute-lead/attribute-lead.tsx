import { use } from "react";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { AttributeIcon } from "../attribute-icon/attribute-icon";
import { CalendarSymbolsContext } from "../event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../event-glyphs/event-glyphs";

import { AttributeIconsContext } from "./attribute-lead-icons.constants";
import { useAttributeLead } from "./hooks/use-attribute-lead/use-attribute-lead";
import { useLeadMode } from "./hooks/use-lead-mode/use-lead-mode";

import type { ReactNode } from "react";

// 🔖 Type

/** A name, with its attribute id and icon. */
export interface AttributeLeadProperties {
  className?: string;
  /**
   * A lucide slug to use when the attribute's id has none.
   */
  icon?: string | undefined;
  id?: string | undefined;
  label: string;
}

// 🧩 Component

/**
 * Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic attribute icon.
 */
export function AttributeLead(
  properties: Readonly<AttributeLeadProperties>,
): ReactNode {
  const {
    className = "inline-flex shrink-0 items-center leading-none",
    icon,
    id,
    label,
  } = properties;

  // 🪝 Hooks
  const icons = use(AttributeIconsContext);
  const symbols = use(CalendarSymbolsContext);
  const { lead } = useAttributeLead(
    (id === undefined ? undefined : icons.get(id)) ?? icon,
    label,
    id,
  );
  const { mode } = useLeadMode(lead, symbols);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-lead"
    >
      {mode === "icon" ? (
        <AttributeIcon
          className="size-3 shrink-0"
          name={lead.value}
        />
      ) : null}
      {mode === "glyphs" ? (
        <EventGlyphs
          file={lead.file}
          glyphs={lead.value}
          name={label.split(NAME_SEPARATOR).at(-1) ?? label}
        />
      ) : null}
      {mode === "emoji" ? lead.value : null}
    </div>
  );
}
