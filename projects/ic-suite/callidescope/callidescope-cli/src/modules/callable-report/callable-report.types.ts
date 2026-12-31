import type { AddressCommandOptions } from "@callidescope/input";

// 🏷️ Types

/** What one command asks to be printed. */
export interface CallableReportArguments {
  readonly command: CallableReportCommand;
  readonly options: AddressCommandOptions;
}

/** A command that reports on addressed callables. */
export type CallableReportCommand = "breadth" | "depth";
