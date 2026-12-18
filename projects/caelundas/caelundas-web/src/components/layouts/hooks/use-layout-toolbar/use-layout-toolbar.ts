import { useLayouts } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";

import { useToolbarFilters } from "./hooks/use-toolbar-filters/use-toolbar-filters";
import { useToolbarNavigation } from "./hooks/use-toolbar-navigation/use-toolbar-navigation";
import { useToolbarSticky } from "./hooks/use-toolbar-sticky/use-toolbar-sticky";

import type {
  UseLayoutToolbarProperties,
  UseLayoutToolbarResult,
} from "./use-layout-toolbar.types";

// 🧩 Hook

/**
 * Coordinates toolbar navigation, date-range filter controls, sticky pinning, and layout sizing.
 */
export function useLayoutToolbar(
  properties: Readonly<UseLayoutToolbarProperties>,
): UseLayoutToolbarResult {
  const {
    compact = false,
    layout = "month",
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
  const sticky = useToolbarSticky(compact);

  // 🏗 Setup
  const layoutClassName = getLayoutClassName(compact);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleNavigationChange,
    layoutClassName,
    sticky,
    toolbarFilters,
  };
}
