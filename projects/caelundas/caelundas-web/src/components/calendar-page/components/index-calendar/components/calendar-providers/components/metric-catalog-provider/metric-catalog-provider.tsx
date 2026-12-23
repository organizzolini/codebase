import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { metricCatalogOptions } from "../../../../../../../calendar-frame/events-api.utilities";

import { buildMetricCatalog } from "./hooks/use-build-metric-catalog/use-build-metric-catalog.utilities";
import {
  EMPTY_CATALOG,
  MetricCatalogContext,
} from "./metric-catalog-provider.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The tree it serves, and a class for its element.
 */
export interface MetricCatalogProviderProperties {
  children?: ReactNode;
  className?: string;
}

// 🧩 Component

/**
 * Reads the API's metric catalog once and passes it, its status and a retry to every component beneath, so none threads them through.
 */
export function MetricCatalogProvider(
  properties: Readonly<MetricCatalogProviderProperties>,
): ReactNode {
  const { children, className } = properties;

  // 🪝 Hooks
  const {
    data: catalog,
    error,
    refetch,
  } = useQuery({ ...metricCatalogOptions(), select: buildMetricCatalog });

  // 🏗 Setup
  const value = useMemo(
    () => ({
      catalog: catalog ?? EMPTY_CATALOG,
      error: error ?? undefined,
      retry: () => {
        void refetch();
      },
      status:
        catalog === undefined
          ? error === null
            ? ("loading" as const)
            : ("error" as const)
          : ("ready" as const),
    }),
    [catalog, error, refetch],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="metric-catalog-provider"
    >
      <MetricCatalogContext value={value}>{children}</MetricCatalogContext>
    </div>
  );
}
