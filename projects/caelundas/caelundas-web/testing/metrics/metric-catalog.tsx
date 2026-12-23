import { QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook } from "@testing-library/react";
import { useState } from "react";

import { useBuildMetricCatalog } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/hooks/use-build-metric-catalog/use-build-metric-catalog";
import { MetricCatalogContext } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";
import { createTestQueryClient } from "../api/query-client";

import { METRIC_CATALOG_FIXTURE } from "./metric-catalog-fixture";

import type { MetricCatalog } from "../../src/components/layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { MetricFieldsFragment } from "../../src/graphql/generated/operations";
import type { RenderOptions, RenderResult } from "@testing-library/react";
import type { ReactNode } from "react";

/**
 * The API's catalog, as the web code reads it once loaded.
 */
export const CATALOG: MetricCatalog = renderHook(() =>
  useBuildMetricCatalog(),
).result.current.buildMetricCatalog(METRIC_CATALOG_FIXTURE);

/**
 * One of the catalog's metrics by its slug; fails for a slug it lacks.
 */
export function getMetric(slug: string): MetricFieldsFragment {
  const metric = CATALOG.bySlug.get(slug);

  if (metric === undefined) {
    throw new Error(`The catalog fixture has no metric ${slug}`);
  }

  return metric;
}

/**
 * Renders its children over the catalog, already loaded, so a test needs no provider or API.
 */
export function MetricCatalogFixture(
  properties: Readonly<{ children?: ReactNode }>,
): ReactNode {
  const [client] = useState(createTestQueryClient);

  return (
    <QueryClientProvider client={client}>
      <MetricCatalogContext
        value={{
          catalog: CATALOG,
          error: undefined,
          retry: () => {},
          status: "ready",
        }}
      >
        {properties.children}
      </MetricCatalogContext>
    </QueryClientProvider>
  );
}

/**
 * Renders a component over the loaded catalog; its rerenders keep it too.
 */
export function renderWithCatalog(
  ui: ReactNode,
  options?: Omit<RenderOptions, "wrapper">,
): RenderResult {
  return render(ui, { ...options, wrapper: MetricCatalogFixture });
}
