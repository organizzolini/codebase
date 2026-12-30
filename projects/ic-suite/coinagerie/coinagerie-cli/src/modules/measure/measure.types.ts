// 🏷️ Types

import type { MeasureOptions } from "@coinagerie/core";

/** The flags the `measure` command reads. */
export interface MeasureCommandOptions extends MeasureOptions {
  /** Required with directories: each one's configuration, relative to it. */
  readonly projectConfigurationPath?: string | undefined;
}
