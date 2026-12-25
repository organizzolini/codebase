import type { PreparedProject } from "../project-metrics/project-metrics.types";
import type { SideProject } from "../side-measurement/side-measurement.types";
import type { Branch, Side } from "@codebase/processes";

// 🏷️ Types

/** What `measure` reads. */
export interface MeasureBranchArguments {
  branch: Branch;
  prepared: PreparedProject[];
}

/** The projects to measure on each side. */
export type SideRequests = Record<Side, SideProject[]>;
