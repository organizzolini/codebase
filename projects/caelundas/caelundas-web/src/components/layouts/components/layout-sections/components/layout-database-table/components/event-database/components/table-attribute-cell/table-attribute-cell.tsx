import { usePill } from "../../../../../../../../hooks/use-pill/use-pill";
import { Pill } from "../../../../../../../pill/pill";
import { useTable } from "../../../../hooks/use-table/use-table";
import { PILL_CLASS_NAME } from "../../../../layout-database-table.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The event, and the path whose attributes the cell names. */
export interface TableAttributeCellProperties {
  className?: string;
  prefix: string;
  record: CalendarEventRecord;
}

// 🧩 Component

/**
 * Renders the values an event has of a field, each as an opaque pill of its icon or symbol and its name.
 */
export function TableAttributeCell(
  properties: Readonly<TableAttributeCellProperties>,
): ReactNode {
  const { className, prefix, record } = properties;

  // 🪝 Hooks
  const { getAttributeCellEntries } = useTable();
  const { getAttributePillProperties } = usePill();

  // 🏗 Setup
  const entries = getAttributeCellEntries(record, prefix);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-attribute-cell"
    >
      <span className="flex flex-wrap gap-1">
        {entries.map((entry) => (
          <span
            key={`${entry.id}|${entry.label}`}
            className={`${PILL_CLASS_NAME} text-xs`}
            data-testid="table-attribute-pill"
          >
            <Pill {...getAttributePillProperties(entry.id, entry.label)} />
          </span>
        ))}
      </span>
    </div>
  );
}
