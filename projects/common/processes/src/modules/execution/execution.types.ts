// 🏷️ Types

/** A program and its arguments, run with no shell between. */
export type Command = readonly [executable: string, ...args: string[]];

/** Why a command did not simply exit. */
export interface ExecutionFailure {
  /** The system error code, such as `ENOENT`, when there was one. */
  readonly code?: string;
  readonly message: string;
  /** The signal that killed the process. */
  readonly signal?: NodeJS.Signals;
}

/** How a child process runs. */
export interface ExecutionOptions {
  /** Working directory. Defaults to this process's. */
  readonly cwd?: string;
  /** Variables added to this process's environment, or the whole environment with `replaceEnvironment`. */
  readonly env?: NodeJS.ProcessEnv;
  /** Runs in its own process group, ended at this process's exit. `executeAsync` only. */
  readonly group?: boolean;
  /** Text written to standard input, which is closed after it. */
  readonly input?: string;
  /** Bytes each captured stream may hold before the process is stopped. Defaults to 64 MiB. */
  readonly maxBuffer?: number;
  /** Where the output goes. Defaults to `capture`. */
  readonly output?: ExecutionOutput;
  /** Uses `env` alone as the environment instead of extending this process's. */
  readonly replaceEnvironment?: boolean;
  /** Milliseconds before the process is killed. */
  readonly timeout?: number;
}

/** Where standard output goes: the caller, this process, a file, or both. */
export type ExecutionOutput =
  | "capture"
  | "inherit"
  | "tee"
  | { readonly file: string };

/** What an asynchronous run has seen so far. */
export interface ExecutionProgress {
  /** Bytes each captured stream may hold. */
  readonly cap: number;
  /** Aborts once the run passes its timeout, when it has one. */
  deadline?: AbortSignal | undefined;
  failure?: ExecutionFailure | undefined;
  /** Whether each chunk is also written to this process's own stream. */
  readonly relay: boolean;
  stderr: string;
  stdout: string;
}

/** What a finished child process printed, and how it ended. */
export interface ExecutionResult {
  /** Why it did not simply exit: never started, signalled, timed out, or over its cap. */
  readonly failure?: ExecutionFailure;
  /** Exit code. A process that never started or died to a signal reports 1. */
  readonly status: number;
  readonly stderr: string;
  readonly stdout: string;
  readonly timedOut: boolean;
}
