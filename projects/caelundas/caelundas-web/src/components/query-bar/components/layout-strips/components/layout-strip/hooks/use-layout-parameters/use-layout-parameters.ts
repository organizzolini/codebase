import { useMemo } from "react";

import { useDateFiltering } from "./hooks/use-date-filtering/use-date-filtering";
import { useDisplayQuery } from "./hooks/use-display-query/use-display-query";
import { useDisplaying } from "./hooks/use-displaying/use-displaying";
import { useLayoutQuery } from "./hooks/use-layout-query/use-layout-query";
import { useLayout } from "./hooks/use-layout/use-layout";

import type { UseLayoutParametersResult } from "./use-layout-parameters.types";

// 🧩 Hook

/**
 * Composes the layout, date and display handlers over the layout and display query hooks, and gives the page their keys.
 */
export function useLayoutParameters(
  timeZone: string,
): UseLayoutParametersResult {
  // 🪝 Hooks
  const { value: layoutValue } = useLayoutQuery();
  const { value: displayValue } = useDisplayQuery();
  const dateFiltering = useDateFiltering(timeZone);
  const displaying = useDisplaying();
  const layout = useLayout();

  // 🏗 Setup
  const parameters = useMemo(
    () => ({ ...layoutValue, ...displayValue }),
    [displayValue, layoutValue],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...dateFiltering, ...displaying, ...layout, params: parameters };
}
