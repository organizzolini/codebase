// 🏷️ Types

import type { CLUSTER_JOB_TARGETS } from "./cluster-jobs.constants";

/** A run of a project's command line as a Job. */
export interface ClusterJob {
  /** The command and its arguments, after the entry file. */
  arguments: readonly string[];
  /** The project whose command line runs, such as `lexico`. */
  project: string;
  /** Environment variables the command reads its settings from, by name. */
  settings?: Readonly<Record<string, string>>;
  /** Which of the project's databases the Job writes. */
  target: ClusterJobTarget;
}

/** A database a Job can write. */
export type ClusterJobTarget = (typeof CLUSTER_JOB_TARGETS)[number];
