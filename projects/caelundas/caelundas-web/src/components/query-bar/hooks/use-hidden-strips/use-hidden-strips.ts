import { isMetricLayout } from "../use-layout-parameters/layout-names.utilities";

import type { PageData } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseHiddenStripsResult } from "./use-hidden-strips.types";

// 🧩 Hook

/**
 * Gives the shared strips a layout has no use for: only the table pages and, with the metric layouts, selects.
 */
export function useHiddenStrips(
  layout: LayoutName,
  page: null | PageData | undefined,
): UseHiddenStripsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const isTable = layout === "table";
  const hidden: UseHiddenStripsResult["hidden"][number][] = [];

  if (layout === "skyfield") hidden.push("group", "sort");

  if (!isTable && !isMetricLayout(layout)) hidden.push("select");

  if (!isTable || !page) hidden.push("page");

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { hidden };
}
