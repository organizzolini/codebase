import type {
  UseToolbarFiltersProperties,
  UseToolbarFiltersResult,
} from "./use-toolbar-filters.types";

// 🧩 Hook

/**
 * Gives the toolbar's filters the date range to draw: how the period moves and the picker that sets it.
 */
export function useToolbarFilters(
  properties: Readonly<UseToolbarFiltersProperties>,
): UseToolbarFiltersResult {
  const { createDatePicker, filters, navigation } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toolbarFilters: filters?.({
      navigation,
      picker: createDatePicker(properties),
    }),
  };
}
