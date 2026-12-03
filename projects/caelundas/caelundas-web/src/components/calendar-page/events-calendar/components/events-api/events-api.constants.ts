import { z } from "zod";

import type {
  TimelineScale as ApiTimelineScale,
  Layout,
} from "../../../../../graphql/generated/operations";
import type {
  LayoutName,
  TimelineScale,
} from "../../../../../hooks/use-layout-params/layout-names.types";

// ♟️ Constants

/**
 * The API's default GraphQL URL, when the build variable is unset.
 */
export const DEFAULT_CAELUNDAS_API_URL = "http://localhost:6173/graphql";

/**
 * Validates a GraphQL response envelope: data and errors.
 */
export const responseSchema = z.object({
  data: z.unknown().optional(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

/**
 * The API's name for each layout the link names.
 */
export const API_LAYOUTS: Readonly<Record<LayoutName, Layout>> = {
  // The metric layouts read the table's days.
  charts: "AGENDA",
  day: "DAY",
  month: "MONTH",
  table: "AGENDA",
  timeline: "TIMELINE",
  totals: "AGENDA",
  week: "WEEK",
};

/**
 * The API's name for each span the timeline shows.
 */
export const API_SCALES: Readonly<Record<TimelineScale, ApiTimelineScale>> = {
  day: "DAY",
  month: "MONTH",
  quarter: "QUARTER",
  week: "WEEK",
  year: "YEAR",
};
