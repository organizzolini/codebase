import type { projectGraphSchema } from "./target-groups.constants";
import type { z } from "zod";

// 🏷️ Types

/** What to ask `nx affected` for in place of the requested targets. */
export interface TargetGroupsExpansion {
  /** Projects that have a check but none of the requested targets. */
  exclude: readonly string[];
  /** The checks, with each group replaced by its members. */
  targets: readonly string[];
}

/** Each project's targets, by project name. */
export type TargetsByProject = ReadonlyMap<
  string,
  z.infer<
    typeof projectGraphSchema
  >["graph"]["nodes"][string]["data"]["targets"]
>;
