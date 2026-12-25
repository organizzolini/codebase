// 🏷️ Types

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";
import type { Branch, Snapshot } from "../../snapshots.types";
import type { z } from "zod";

/** What starting one side's script takes. */
export interface CommandArguments {
  folder: string;
  script: string;
  side: "after" | "before";
}

/** What `exchange` asks of each side. */
export interface ExchangeArguments<Output> {
  branch: Branch;
  /** The schema of an output file, or what gives each side's. */
  output: ((side: Snapshot) => z.ZodType<Output>) | z.ZodType<Output>;
  /** Names the temporary folder of the request and output files. */
  prefix: string;
  /** What a side's request file holds; undefined starts nothing for it. */
  request: (side: Snapshot) => unknown;
  /** Run as `node <script> <request file> <output file>`. */
  script: string;
}

/** Each side's output; undefined for a side not started. */
export interface ExchangeResults<Output> {
  after: Output | undefined;
  before: Output | undefined;
}

/** What reading both sides' outputs takes. */
export interface OutputsArguments<Output> {
  /** A side with no body was not started. */
  bodies: { after: unknown; before: unknown };
  branch: Branch;
  folder: string;
  output: ExchangeArguments<Output>["output"];
  /** Takes the temporary folder out of a message. */
  scrub: (text: string) => string;
}

/** What reading one side's output takes. */
export interface ReadArguments<Output> {
  folder: string;
  schema: z.ZodType<Output>;
  side: "after" | "before";
}

/** What writing the request files takes. */
export interface RequestArguments {
  /** An undefined body writes nothing. */
  bodies: { after: unknown; before: unknown };
  folder: string;
  /** Takes the temporary folder out of a message. */
  scrub: (text: string) => string;
}

/** What `run` starts. */
export interface RunArguments {
  /** The two sides, and the checkout both commands run in. */
  branch: Branch;
  /** The command that measures a side. */
  command: (side: Snapshot) => Command;
  /** Variables added to this process's environment for a side. */
  environment?: (side: Snapshot) => NodeJS.ProcessEnv;
}

/** A side whose command did not exit 0. */
export type SideFailure = [side: "after" | "before", result: ExecutionResult];

/** How each side's command ended. */
export interface SideResults {
  after: ExecutionResult;
  before: ExecutionResult;
}

/** What both `run` and `exchange` start. */
export interface SpawnArguments extends Omit<RunArguments, "command"> {
  /** Undefined starts nothing for that side. */
  command: (side: Snapshot) => Command | undefined;
  /** Where both commands run, instead of the checkout. */
  directory?: string;
}
