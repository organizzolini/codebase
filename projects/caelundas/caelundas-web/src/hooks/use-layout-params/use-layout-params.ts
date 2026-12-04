import { useSearch } from "@tanstack/react-router";

import { useDateFiltering } from "./hooks/use-date-filtering/use-date-filtering";
import { useDisplaying } from "./hooks/use-displaying/use-displaying";
import { useLayout } from "./hooks/use-layout/use-layout";
import { readLayoutParameters } from "./use-layout-params.utilities";

import type { UseLayoutParamsResult as UseLayoutParametersResult } from "./use-layout-params.types";

// 🧩 Hook

/**
 * Composes the layout, date and display hooks and reads the layout's keys once for the whole page.
 */
export function useLayoutParams(timeZone: string): UseLayoutParametersResult {
  // 🪝 Hooks
  // Only the layout's keys, shared structurally, so a change to the sky alone does not render the page again.
  const parameters = useSearch({
    from: "/",
    select: readLayoutParameters,
    structuralSharing: true,
  });
  const dateFiltering = useDateFiltering(timeZone);
  const displaying = useDisplaying();
  const layout = useLayout();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...dateFiltering, ...displaying, ...layout, params: parameters };
}
