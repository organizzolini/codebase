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
  nodeFlags: readonly string[];
  script: string;
  side: Side;
}

/** What `exchange` asks of each side. */
export interface ExchangeArguments<Output> {
  branch: Branch;
  /** A side's variables, made from those it would otherwise get. */
  environmentFor?: (
    snapshot: Snapshot,
    environment: NodeJS.ProcessEnv,
  ) => NodeJS.ProcessEnv;
  /** Node flags for each side; this process's and NODE_OPTIONS' win. */
  nodeFlags?: readonly string[];
  /** The schema of an output file, or what gives each side's. */
  outputSchema:
    | ((snapshot: Snapshot, side: Side) => z.ZodType<Output>)
    | z.ZodType<Output>;
  /** Names the temporary folder of the request and output files. */
  prefix: string;
  /** What a side's request file holds; undefined starts nothing for it. */
  requestFor: (snapshot: Snapshot, side: Side) => unknown;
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
  bodies: Record<Side, unknown>;
  branch: Branch;
  folder: string;
  outputSchema: ExchangeArguments<Output>["outputSchema"];
  /** Takes the temporary folder out of a message. */
  scrub: (text: string) => string;
}

/** What reading one side's output takes. */
export interface ReadArguments<Output> {
  folder: string;
  schema: z.ZodType<Output>;
  side: Side;
}

/** What writing the request files takes. */
export interface RequestArguments {
  /** An undefined body writes nothing. */
  bodies: Record<Side, unknown>;
  folder: string;
  /** Takes the temporary folder out of a message. */
  scrub: (text: string) => string;
}

/** A side's name; its files are that side's `Snapshot`. */
export type Side = "after" | "before";

/** A side whose script did not exit 0. */
export type SideFailure = [side: Side, result: ExecutionResult];

/** How each side's script ended. */
export interface SideResults {
  after: ExecutionResult;
  before: ExecutionResult;
}

/** How to start one side's script. */
export interface SideStart {
  command: Command;
  environment: NodeJS.ProcessEnv;
}
