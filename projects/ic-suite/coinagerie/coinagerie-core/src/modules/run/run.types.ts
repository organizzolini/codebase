// 🏷️ Types

import type { DeliveryService } from "@coinagerie/output";

/** Arguments for running many projects' checks or writes. */
export interface BatchArguments {
  /** The projects' folders, absolute or relative to `workspaceRoot`. */
  readonly directories: readonly string[];
  readonly mode: CheckMode;
  /** Each project's configuration, relative to its directory; never searched for. */
  readonly projectConfigurationPath: string;
  /** The workspace root, which paths in the report are relative to. */
  readonly workspaceRoot: string;
}

/** One project's verdict, named by the directory it was asked for. */
export interface BatchVerdict extends CheckVerdict {
  readonly directory: string;
}

/** One destination a check found out of step, or a write changed. */
export type Change = ReturnType<DeliveryService["check"]>[number];

/** Whether a run judges the glossaries against the code or rewrites them. */
export type CheckMode = Exclude<CollectMode, "print">;

/** One project's verdict: whether it passed, and what to report. */
export interface CheckVerdict {
  readonly ok: boolean;
  readonly report: string;
}

/** One notice a collect run raises, for its caller to log. */
export interface CollectEntry {
  readonly context: Record<string, unknown> | undefined;
  readonly level: "error" | "info";
  readonly message: string;
}

/** Mode for the vocabulary: print, check, or write it. */
export type CollectMode = "check" | "print" | "write";

/** The flags a collect run reads, as the command line gives them. */
export interface CollectOptions {
  /** Fail when any destination's words disagree with the code's. */
  check?: boolean | undefined;
  /** Required: the configuration file, relative to the working directory. */
  config?: string | undefined;
  /** Replaces the description of every markdown destination. */
  description?: string | undefined;
  /** Replaces the configuration's `exclude.paths`. */
  excludePaths?: string[] | undefined;
  /** The format printed to standard output when no destination is checked or written. */
  format?: string | undefined;
  /** Replaces the configuration's `include`. */
  include?: string[] | undefined;
  /** A JSON destination replacing the configuration's `outputs`. */
  outputJson?: string | undefined;
  /** A markdown destination replacing the configuration's `outputs`. */
  outputMarkdown?: string | undefined;
  /** Rewrite every destination to hold exactly the code's words. */
  write?: boolean | undefined;
}

/** What a collect run leaves for its caller. */
export interface CollectResult {
  /** Failures and notices, in the order the run raised them. */
  readonly entries: readonly CollectEntry[];
  /** True when an entry is a failure. */
  readonly failed: boolean;
  /** The glossary to print to standard output, when the run printed one. */
  readonly printed: string | undefined;
}
