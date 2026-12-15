import {
  MetricCatalogDocument,
  MetricsDocument,
} from "../../../../../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../../../../../query-bar/components/query-data/components/data-api/events-api.utilities";

import type {
  MetricCatalogQuery,
  MetricsInput,
} from "../../../../../../../../../../graphql/generated/operations";
import type { MetricsData } from "../../../../../../../../../query-bar/components/query-data/components/data-api/events-api.types";
import type { UseEventsApiResult } from "./use-events-api.types";

// 🧩 Hook

/**
 * Finds the API's metric catalog and metrics.
 */
export function useEventsApi(): UseEventsApiResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findMetricCatalog, findMetrics };
}

// 🔏 Private Functions

/**
 * Reads the catalog of metrics the API measures: what each is called, shows, measures and how it adds up.
 */
async function findMetricCatalog(): Promise<
  MetricCatalogQuery["metricCatalog"]
> {
  const { metricCatalog } = await queryApi(MetricCatalogDocument, {});

  return metricCatalog;
}

/**
 * Reads a period's event metrics, for the whole set and each group, with the previous period's when asked.
 */
async function findMetrics(input: MetricsInput): Promise<MetricsData> {
  const { metrics } = await queryApi(MetricsDocument, { input });

  return metrics;
}
