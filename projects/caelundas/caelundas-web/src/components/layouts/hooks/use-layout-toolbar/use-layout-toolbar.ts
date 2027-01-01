import { useLayouts } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import {
  PAGE_SCROLLING_CLASS_NAME,
  PAGE_SCROLLING_LAYOUTS,
} from "../../layouts.constants";

import { useToolbarFilters } from "./hooks/use-toolbar-filters/use-toolbar-filters";
import { useToolbarNavigation } from "./hooks/use-toolbar-navigation/use-toolbar-navigation";

import type {
  UseLayoutToolbarProperties,
  UseLayoutToolbarResult,
} from "./use-layout-toolbar.types";

// 🧩 Hook

/**
 * Coordinates toolbar navigation, date-range filter controls, and layout sizing.
 */
export function useLayoutToolbar(
  properties: Readonly<UseLayoutToolbarProperties>,
): UseLayoutToolbarResult {
  const {
    compact = false,
    filtersBelow = false,
    layout = "calendar-month",
    scale = DEFAULT_TIMELINE_SCALE,
  } = properties;

  // 🪝 Hooks
  const { handleNavigationChange, navigation } = useToolbarNavigation({
    ...properties,
    layout,
    scale,
  });
  const { createDatePicker, getLayoutClassName } = useLayouts();
  const { toolbarFilters } = useToolbarFilters({
    ...properties,
    createDatePicker,
    layout,
    navigation,
    scale,
  });

  // 🏗 Setup
  const layoutClassName =
    filtersBelow && PAGE_SCROLLING_LAYOUTS.has(layout)
      ? PAGE_SCROLLING_CLASS_NAME
      : getLayoutClassName(compact);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleNavigationChange,
    layoutClassName,
    toolbarFilters,
  };
}
