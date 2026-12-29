// 🏷️ Types

import type { ProjectMetrics } from "@codometer/interface";

/** Each part's lines, none where there is nothing to say. */
export interface RenderedSizes {
  sizes: readonly string[];
  unweighed: readonly string[];
}

/** What the bundle sizes are built from. */
export interface RenderSizesArguments {
  /** Run the baseline came from; unset when there is no run to link. */
  baselineUrl: string | undefined;
  sizes: readonly ProjectMetrics[];
  /** Projects only the baseline weighed. */
  unweighed: readonly string[];
}
