// 🏷️ Types
import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";
import type { Input } from "../../src/modules/input/input.types";
import type { DetectorFamily } from "../../src/modules/perfective/perfective.types";

/** What one sweep of the pipeline detected. */
export interface PipelineWindow {
  /** Perfective then progressive events, sorted by start time. */
  events: DetectedCalendarEvent[];
  /** The validated input the sweep ran with, including the derived timezone. */
  input: Input;
  /** Instantaneous events from the minute-by-minute pass. */
  perfective: DetectedCalendarEvent[];
  /** Span events the progressive pass built from the perfective ones. */
  progressive: DetectedCalendarEvent[];
  /** What a run stores: every span, and the instants no span starts or ends on, sorted by start time. */
  stored: DetectedCalendarEvent[];
}

/** How a sweep differs from running every detector. */
export interface PipelineWindowOptions {
  /** The detector families to run. Defaults to all of them. */
  families?: ReadonlySet<DetectorFamily>;
  /** The families the progressive pass builds spans for, where most of a sweep's time goes. Defaults to `families`. */
  spanFamilies?: ReadonlySet<DetectorFamily>;
}

/**
 * Place and date range to sweep; `endDate` is inclusive.
 */
export interface PipelineWindowRequest {
  /** Last date swept, `YYYY-MM-DD`, in the observer's timezone. */
  endDate: string;
  latitude: number;
  longitude: number;
  /** First date swept, `YYYY-MM-DD`, in the observer's timezone. */
  startDate: string;
}
