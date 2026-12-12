import { usePill } from "../../../../../hooks/controls/use-pill/use-pill";
import { useTable } from "../../../../../hooks/layout-database-table/use-table/use-table";
import { Pill } from "../../../../controls/pill/pill";
import { PILL_CLASS_NAME } from "../../layout-database-table.constants";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The event, and the path whose tags the cell names. */
export interface TableTagCellProperties {
  className?: string;
  prefix: string;
  record: CalendarEventRecord;
}

// 🧩 Component

/**
 * Renders the tags an event has beneath a path, each as an opaque pill of its icon or symbol and its name.
 */
export function TableTagCell(
  properties: Readonly<TableTagCellProperties>,
): ReactNode {
  const { className, prefix, record } = properties;

  // 🪝 Hooks
  const { getTagCellEntries } = useTable();
  const { getTagPillProperties } = usePill();

  // 🏗 Setup
  const entries = getTagCellEntries(record, prefix);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <span
      className={`flex flex-wrap gap-1 ${className ?? ""}`}
      data-testid="table-tag-cell"
    >
      {entries.map((entry) => (
        <span
          key={`${entry.id}|${entry.label}`}
          className={`${PILL_CLASS_NAME} text-xs`}
          data-testid="table-tag-pill"
        >
          <Pill {...getTagPillProperties(entry.id, entry.label)} />
        </span>
      ))}
    </span>
  );
}
