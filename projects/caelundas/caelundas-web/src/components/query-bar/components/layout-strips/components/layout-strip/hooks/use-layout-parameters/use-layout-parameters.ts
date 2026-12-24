import { useDisplaying } from "./hooks/use-displaying/use-displaying";
import { useLayoutQuery } from "./hooks/use-layout-query/use-layout-query";
import { useLayout } from "./hooks/use-layout/use-layout";

import type { UseLayoutParametersResult } from "./use-layout-parameters.types";

// 🧩 Hook

/**
 * Composes the layout and display handlers, and gives the page the layout's keys.
 */
export function useLayoutParameters(
  timeZone: string,
): UseLayoutParametersResult {
  // 🪝 Hooks
  const { value: layoutValue } = useLayoutQuery();
  const displaying = useDisplaying();
  const layout = useLayout(timeZone);

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...displaying, ...layout, params: layoutValue };
}
