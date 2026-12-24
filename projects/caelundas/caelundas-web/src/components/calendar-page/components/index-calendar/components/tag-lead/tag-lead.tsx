import { use } from "react";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { CalendarSymbolsContext } from "../event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../event-glyphs/event-glyphs";
import { TagIcon } from "../tag-icon/tag-icon";

import { useLeadMode } from "./hooks/use-lead-mode/use-lead-mode";
import { useTagLead } from "./hooks/use-tag-lead/use-tag-lead";
import { TagIconsContext } from "./tag-lead-icons.constants";

import type { ReactNode } from "react";

// 🔖 Type

/** A name, with its tag id and icon. */
export interface TagLeadProperties {
  className?: string;
  /**
   * A lucide slug to use when the tag's id has none.
   */
  icon?: string | undefined;
  id?: string | undefined;
  label: string;
}

// 🧩 Component

/**
 * Renders the symbol that leads a name: its glyph or emoji by the calendar's setting, else its icon, else the generic tag icon.
 */
export function TagLead(properties: Readonly<TagLeadProperties>): ReactNode {
  const {
    className = "inline-flex shrink-0 items-center leading-none",
    icon,
    id,
    label,
  } = properties;

  // 🪝 Hooks
  const icons = use(TagIconsContext);
  const symbols = use(CalendarSymbolsContext);
  const { lead } = useTagLead(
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
      data-testid="tag-lead"
    >
      {mode === "icon" ? (
        <TagIcon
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
