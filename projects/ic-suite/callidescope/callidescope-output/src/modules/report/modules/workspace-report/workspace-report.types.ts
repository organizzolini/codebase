// 🏷️ Types

import type { ProjectLimitsLookup } from "../../../project-reports/project-reports.types";
import type { ProjectReport } from "@callidescope/interface";

/** One project's index row and the scoreboard's bucketing numbers. */
export interface ProjectIndexRow {
  readonly deepest: number;
  readonly headroom: number;
  readonly limit: number;
  readonly projectName: string;
  readonly reactResultCount: number;
  readonly widest: number;
}

/** Arguments for rendering the per-project index and its scoreboard. */
export interface RenderProjectIndexArguments {
  readonly limits: ProjectLimitsLookup;
  readonly projects: readonly ProjectReport[];
}
