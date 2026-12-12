import { useMemo } from "react";

import { useDisplayQuery } from "../../query/use-display-query/use-display-query";
import { useLayoutQuery } from "../../query/use-layout-query/use-layout-query";

import { useDateFiltering } from "./hooks/use-date-filtering/use-date-filtering";
import { useDisplaying } from "./hooks/use-displaying/use-displaying";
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
