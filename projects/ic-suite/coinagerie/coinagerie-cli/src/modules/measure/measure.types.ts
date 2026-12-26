// 🏷️ Types

import type { CollectOptions } from "@coinagerie/core";

/** The flags the `measure` command reads. */
export interface MeasureCommandOptions extends CollectOptions {
  /** Required with directories: each one's configuration, relative to it. */
  readonly projectConfigurationPath?: string | undefined;
}
