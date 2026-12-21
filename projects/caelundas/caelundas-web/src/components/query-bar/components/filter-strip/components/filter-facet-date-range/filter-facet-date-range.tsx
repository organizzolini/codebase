import { CalendarDatePicker } from "../calendar-date-picker/calendar-date-picker";

import type { FilterDateRange } from "../../filter-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The picker's days and how to close it.
 */
export interface FilterFacetDateRangeProperties {
  className?: string;
  onClose: () => void;
  picker: NonNullable<FilterDateRange["picker"]>;
}

// 🧩 Component

/**
 * Renders what the date range button opens: the date picker.
 */
export function FilterFacetDateRange(
  properties: Readonly<FilterFacetDateRangeProperties>,
): ReactNode {
  const { className, onClose, picker } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="filter-facet-date-range"
    >
      <CalendarDatePicker
        {...picker}
        onClose={onClose}
      />
    </div>
  );
}
