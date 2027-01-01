import {
  isDatabaseLayout,
  isPagedLayout,
} from "../use-layout-parameters/layout-names.utilities";

import type { PageData } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseHiddenStripsResult } from "./use-hidden-strips.types";

// 🧩 Hook

/**
 * Gives the shared strips a layout has no use for: only the table, list and grid page, and only the Database layouts select.
 */
export function useHiddenStrips(
  layout: LayoutName,
  page: null | PageData | undefined,
  isLoading = false,
): UseHiddenStripsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const hidden: UseHiddenStripsResult["hidden"][number][] = [];

  if (layout === "skyfield") hidden.push("group", "sort");

  if (!isDatabaseLayout(layout)) hidden.push("select");

  if (!isPagedLayout(layout) || !(page || isLoading)) hidden.push("page");

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { hidden };
}
