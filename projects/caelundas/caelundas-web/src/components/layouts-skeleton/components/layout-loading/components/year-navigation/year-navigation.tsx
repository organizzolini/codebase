import { useLayoutEffect } from "react";

import { useYearNavigation } from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-year/hooks/use-year-navigation/use-year-navigation";

import type { DateRangeNavigation } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The year shown, and what the toolbar is told of it.
 */
export interface YearNavigationProperties {
  anchor: Date;
  className?: string;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: DateRangeNavigation) => void;
}

// 🧩 Component

/**
 * Reports how the year moves to the toolbar while no year is drawn, and draws nothing visible.
 */
export function YearNavigation(
  properties: Readonly<YearNavigationProperties>,
): ReactNode {
  const { anchor, className, onDateChange, onNavigationChange } = properties;

  // 🪝 Hooks
  const { navigation } = useYearNavigation({ anchor, onDateChange });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Before paint, so the toolbar never shows the title of the view before.
  useLayoutEffect(() => {
    onNavigationChange(navigation);
  }, [navigation, onNavigationChange]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="year-navigation"
      hidden
    >
      {navigation.title}
    </div>
  );
}
