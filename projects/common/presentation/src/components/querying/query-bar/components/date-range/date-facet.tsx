import { DatePicker } from "./components/date-picker/date-picker";

import type { FilterDateRange } from "./date-range.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The picker's days and how to close it.
 */
export interface DateFacetProperties {
  className?: string;
  onClose: () => void;
  picker: NonNullable<FilterDateRange["picker"]>;
}

// 🧩 Component

/**
 * Renders what the date range button opens: the date picker.
 */
export function DateFacet(
  properties: Readonly<DateFacetProperties>,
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
      data-testid="date-facet"
    >
      <DatePicker
        {...picker}
        onClose={onClose}
      />
    </div>
  );
}
