import { useRangeNavigation } from "../../../../../layouts/hooks/use-range-navigation/use-range-navigation";

import type { UseRangeNavigationOptions } from "../../../../../layouts/hooks/use-range-navigation/use-range-navigation.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days shown, and what the toolbar is told of them.
 */
export interface RangeNavigationProperties extends UseRangeNavigationOptions {
  className?: string;
}

// 🧩 Component

/**
 * Reports how a range of days moves to the toolbar while no layout lists it, and draws nothing visible.
 */
export function RangeNavigation(
  properties: Readonly<RangeNavigationProperties>,
): ReactNode {
  const { className, ...range } = properties;

  // 🪝 Hooks
  const { navigation } = useRangeNavigation(range);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="range-navigation"
      hidden
    >
      {navigation.title}
    </div>
  );
}
