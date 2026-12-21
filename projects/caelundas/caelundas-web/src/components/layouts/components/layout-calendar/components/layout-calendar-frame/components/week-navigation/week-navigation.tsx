import { useLayoutEffect } from "react";

import { useEventCalendarNavigation } from "@codebase/presentation";

import type { ToolbarNavigation } from "../../../../../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Where to report the event calendar's navigation.
 */
export interface WeekNavigationProperties {
  className?: string;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
}

// 🧩 Component

/**
 * Reports the event calendar's own navigation, which only a child of the
 * calendar can read, to the toolbar above it, and draws nothing visible.
 */
export function WeekNavigation(
  properties: Readonly<WeekNavigationProperties>,
): ReactNode {
  const { className, onNavigationChange } = properties;

  // 🪝 Hooks
  const navigation = useEventCalendarNavigation();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Before paint, so the toolbar never shows the title of the view before.
  // Every render reports, which ends there: the toolbar re-renders only when
  // the title it is handed differs.
  useLayoutEffect(() => {
    onNavigationChange(navigation);
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="week-navigation"
      hidden
    >
      {navigation.title}
    </div>
  );
}
