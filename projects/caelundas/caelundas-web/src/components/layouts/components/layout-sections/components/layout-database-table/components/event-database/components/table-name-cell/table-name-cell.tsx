import { useContext } from "react";

import { CalendarSymbolsContext } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/event-glyphs";
import { useNameTint } from "../../../../../../../../hooks/use-name-tint/use-name-tint";
import { useEventLabel } from "../../../../../layout-timeline/hooks/use-event-label/use-event-label";
import { PILL_CLASS_NAME } from "../../../../layout-database-table.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The event whose name the cell shows. */
export interface TableNameCellProperties {
  className?: string;
  record: CalendarEventRecord;
}

// 🧩 Component

/**
 * Renders an event's name, led by its symbols as icons or as emojis, whichever the calendar's setting says.
 */
export function TableNameCell(
  properties: Readonly<TableNameCellProperties>,
): ReactNode {
  const { className, record } = properties;

  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();
  const { getNameTint } = useNameTint();
  const symbols = useContext(CalendarSymbolsContext);

  // 🏗 Setup
  const { glyphs, name } = getEventLabel(record);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-name-cell"
    >
      <span
        className={PILL_CLASS_NAME}
        data-testid="table-name-pill"
        style={getNameTint(record.color)}
      >
        {glyphs === name ? null : (
          <span className="shrink-0 text-[1.25em] leading-none">
            {symbols === "glyphs" ? (
              <EventGlyphs
                glyphs={glyphs}
                name={name}
              />
            ) : (
              glyphs
            )}
          </span>
        )}
        <span>{name}</span>
      </span>
    </div>
  );
}
