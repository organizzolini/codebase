import type { releaseConfigurationSchema } from "./semantic-release.constants";
import type { z } from "zod";

// 🏷️ Types

/** The codebase's next version and what it brings. */
export interface NextRelease {
  /** Markdown, starting with the version's heading. */
  readonly notes: string;
  readonly version: string;
}

/** The release configuration, as far as this module reads it. */
export type ReleaseConfiguration = z.infer<typeof releaseConfigurationSchema>;
