// 🏷️ Types

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";
import type { Branch, Snapshot } from "../../snapshots.types";

/** What `run` starts. */
export interface RunArguments {
  /** The two sides, and the checkout both commands run in. */
  branch: Branch;
  /** The command that measures a side; undefined starts nothing for it. */
  command: (side: Snapshot) => Command | undefined;
  /** Where both commands run, instead of the checkout. */
  directory?: string;
  /** Variables added to this process's environment for a side. */
  environment?: (side: Snapshot) => NodeJS.ProcessEnv;
}

/** How each side's command ended. */
export interface SideResults {
  after: ExecutionResult;
  before: ExecutionResult;
}
