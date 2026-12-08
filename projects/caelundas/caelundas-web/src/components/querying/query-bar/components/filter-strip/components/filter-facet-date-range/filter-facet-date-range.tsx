import { QueryMenuTree } from "../../../../../../controls/query-menu-tree/query-menu-tree";
import { DatePickerPanel } from "../../../../../../page/calendar-date-picker/components/date-picker-panel/date-picker-panel";

import type { QueryMenuModel } from "../../../../../../controls/query-strip/query-strip.types";
import type { FilterDateRange } from "../../filter-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The picker's days, how to close it, and the Weekday menu.
 */
export interface FilterFacetDateRangeProperties {
  className?: string;
  onClose: () => void;
  picker: NonNullable<FilterDateRange["picker"]>;
  /**
   * The weekdays to pick under the picker; none are offered when absent.
   */
  weekday?: QueryMenuModel | undefined;
}

// 🧩 Component

/**
 * Renders what the date range button opens: the date picker, then the Weekday menu.
 */
export function FilterFacetDateRange(
  properties: Readonly<FilterFacetDateRangeProperties>,
): ReactNode {
  const { className, onClose, picker, weekday } = properties;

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
      <DatePickerPanel
        layout={picker.layout}
        onApply={picker.onApply}
        onClose={onClose}
        range={picker.range}
        timeZone={picker.timeZone}
      />
      {weekday === undefined ? null : (
        <div className="border-t">
          <QueryMenuTree {...weekday} />
        </div>
      )}
    </div>
  );
}
