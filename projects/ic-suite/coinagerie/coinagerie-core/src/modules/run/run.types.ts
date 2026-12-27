// 🏷️ Types

import type { DeliveryService } from "@coinagerie/output";

/** One destination a check found out of step, or a write changed. */
export type Change = ReturnType<DeliveryService["check"]>[number];

/** Whether a run judges the glossaries against the code or rewrites them. */
export type CheckMode = Exclude<MeasureMode, "print">;

/** One project's verdict: whether it passed, and what to report. */
export interface CheckVerdict {
  readonly ok: boolean;
  readonly report: string;
}

/** One project's verdict, named by the directory it was asked for. */
export interface DirectoryVerdict extends CheckVerdict {
  readonly directory: string;
}

/** Arguments for running many projects' checks or writes. */
export interface MeasureDirectoriesArguments {
  /** The projects' folders, absolute or relative to `workspaceRoot`. */
  readonly directories: readonly string[];
  readonly mode: CheckMode;
  /** Each project's configuration, relative to its directory; never searched for. */
  readonly projectConfigurationPath: string;
  /** The workspace root, which paths in the report are relative to. */
  readonly workspaceRoot: string;
}

/** One notice measuring a directory raises, for its caller to log. */
export interface MeasureEntry {
  readonly context: Record<string, unknown> | undefined;
  readonly level: "error" | "info";
  readonly message: string;
}

/** Mode for the vocabulary: print, check, or write it. */
export type MeasureMode = "check" | "print" | "write";

/** The flags measuring a directory reads, as the command line gives them. */
export interface MeasureOptions {
  /** Fail when any destination's words disagree with the code's. */
  check?: boolean | undefined;
  /** Required: the configuration file, relative to the working directory. */
  config?: string | undefined;
  /** Replaces the description of every markdown destination. */
  description?: string | undefined;
  /** Replaces the configuration's `exclude.paths`. */
  excludePaths?: string[] | undefined;
  /** Prints the words in this format instead of checking them. */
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

/** What measuring a directory leaves for its caller. */
export interface MeasureResult {
  /** Failures and notices, in the order the run raised them. */
  readonly entries: readonly MeasureEntry[];
  /** True when an entry is a failure. */
  readonly failed: boolean;
  /** The glossary to print to standard output, when the run printed one. */
  readonly printed: string | undefined;
}
