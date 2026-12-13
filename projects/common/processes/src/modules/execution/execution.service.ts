import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { Injectable } from "@nestjs/common";

import { commandLine, requireSuccess } from "../../processes.utilities";

import {
  ABNORMAL_EXIT_STATUS,
  MAXIMUM_CAPTURED_BYTES,
} from "./execution.constants";

import type {
  Command,
  ExecutionFailure,
  ExecutionOptions,
  ExecutionProgress,
  ExecutionResult,
} from "./execution.types";
import type {
  ChildProcess,
  SpawnSyncReturns,
  StdioOptions,
} from "node:child_process";

/**
 * Runs child processes: blocking, non-blocking, or throwing on failure.
 *
 * The only place a project touches `node:child_process`, so a test replaces
 * one class and never a module. No method throws except `executeOrThrow`.
 */
@Injectable()
export class ExecutionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Starts the timer that kills a child past its timeout, or none when there is no timeout. */
  private armTimeout(
    child: ChildProcess,
    progress: ExecutionProgress,
    timeout: number | undefined,
  ): NodeJS.Timeout | undefined {
    return timeout === undefined
      ? undefined
      : setTimeout(() => {
          progress.timedOut = true;
          progress.failure = { code: "ETIMEDOUT", message: "timed out" };
          child.kill("SIGKILL");
        }, timeout);
  }

  /** Assembles a result, reporting a process that never started or was signalled as status 1. */
  private buildResult(finished: {
    failure?: ExecutionFailure | undefined;
    status: null | number;
    stderr: string;
    stdout: string;
    timedOut: boolean;
  }): ExecutionResult {
    const { failure, status, stderr, stdout, timedOut } = finished;

    return {
      ...(failure === undefined ? {} : { failure }),
      stderr,
      stdout,
      timedOut,
      // A negative status is libuv's code for a process that never started.
      status: status !== null && status >= 0 ? status : ABNORMAL_EXIT_STATUS,
    };
  }

  /** Closes what `openOutput` opened. */
  private closeOutput(descriptor: number | undefined): void {
    if (descriptor !== undefined) {
      fs.closeSync(descriptor);
    }
  }

  /** Waits for the child to close while collecting both streams and feeding its input. */
  private async collect(
    child: ChildProcess,
    progress: ExecutionProgress,
    input: string | undefined,
  ): Promise<void> {
    // A process that never starts rejects `once` with its spawn error.
    await Promise.all([
      once(child, "close"),
      this.drain(child, "stderr", progress),
      this.drain(child, "stdout", progress),
      this.feed(child, input),
    ]);
  }

  /** Describes death by a signal, or nothing when there was none. */
  private describeSignal(
    signal: NodeJS.Signals | null,
  ): ExecutionFailure | undefined {
    return signal === null
      ? undefined
      : { message: `terminated by signal ${signal}` };
  }

  /** Describes anything thrown while setting a run up, such as a refused argument or a file that cannot be written. */
  private describeThrown(error: unknown): ExecutionFailure {
    return error instanceof Error
      ? {
          ...("code" in error && typeof error.code === "string"
            ? { code: error.code }
            : {}),
          message: error.message,
        }
      : { message: String(error) };
  }

  /** Collects one stream, stopping the process when it passes the cap. */
  private async drain(
    child: ChildProcess,
    name: "stderr" | "stdout",
    progress: ExecutionProgress,
  ): Promise<void> {
    const stream = child[name];
    let bytes = 0;

    if (stream === null) {
      return;
    }

    stream.setEncoding("utf8");

    for await (const chunk of stream as AsyncIterable<string>) {
      progress[name] += chunk;

      if (progress.relay) {
        process[name].write(chunk);
      }

      bytes += Buffer.byteLength(chunk);

      if (bytes > progress.cap && progress.failure === undefined) {
        progress.failure = { code: "ENOBUFS", message: "maxBuffer exceeded" };
        child.kill("SIGKILL");
      }
    }
  }

  /** Reports a run that threw, after stopping the child it left behind. */
  private async fail(
    child: ChildProcess | undefined,
    progress: ExecutionProgress,
    error: unknown,
  ): Promise<ExecutionResult> {
    await this.settle(child);

    return this.buildResult({
      ...progress,
      failure: progress.failure ?? this.describeThrown(error),
      status: null,
    });
  }

  /** Writes the input to standard input and closes it, ignoring a process that stops reading. */
  private async feed(child: ChildProcess, input?: string): Promise<void> {
    if (child.stdin === null || input === undefined) {
      return;
    }

    try {
      await pipeline(Readable.from([input]), child.stdin);
    } catch {
      // A process that exits before reading its input is reported by its exit, not by this write.
    }
  }

  /** Reports a run that closed, by its exit code or the signal that ended it. */
  private finish(
    child: ChildProcess,
    progress: ExecutionProgress,
  ): ExecutionResult {
    return this.buildResult({
      ...progress,
      failure: progress.failure ?? this.describeSignal(child.signalCode),
      status: child.exitCode,
    });
  }

  /** Opens the file a `{ file }` output writes to, or returns nothing for the other modes. */
  private openOutput(options: ExecutionOptions): number | undefined {
    const output = options.output;

    return typeof output === "object"
      ? fs.openSync(output.file, "w")
      : undefined;
  }

  /** The environment a child runs in: this process's plus `env`, or `env` alone. */
  private resolveEnvironment(options: ExecutionOptions): NodeJS.ProcessEnv {
    return options.replaceEnvironment === true
      ? { ...options.env }
      : { ...process.env, ...options.env };
  }

  /** Wires the three standard streams for an output mode and whether input is piped. */
  private resolveStdio(
    options: ExecutionOptions,
    descriptor: number | undefined,
  ): StdioOptions {
    const inherited = options.output === "inherit";
    const input =
      options.input === undefined
        ? inherited || options.output === "tee"
          ? "inherit"
          : "ignore"
        : "pipe";

    return [
      input,
      inherited ? "inherit" : (descriptor ?? "pipe"),
      inherited ? "inherit" : "pipe",
    ];
  }

  /** Kills a child that is still running and waits for it to close, so no process outlives the run. */
  private async settle(child: ChildProcess | undefined): Promise<void> {
    if (
      child?.pid === undefined ||
      child.exitCode !== null ||
      child.signalCode !== null
    ) {
      return;
    }

    child.kill("SIGKILL");

    try {
      await once(child, "close");
    } catch {
      // A child that reports an error is already reported by the failure that brought us here.
    }
  }

  /** Spawns the child with its environment and streams, keeping a listener on it for good. */
  private startChild(
    command: Command,
    options: ExecutionOptions,
    descriptor: number | undefined,
  ): ChildProcess {
    const [executable, ...args] = command;
    const child = spawn(executable, args, {
      cwd: options.cwd,
      env: this.resolveEnvironment(options),
      stdio: this.resolveStdio(options, descriptor),
    });

    // Stays after the run settles, so a late error on the child is never unhandled.
    child.on("error", () => {});

    return child;
  }

  // 🌎 Public Methods

  /**
   * Runs a command to completion, returning its output and exit code. Never
   * throws. Calls no helper, as its callers sit deep.
   */
  public execute(
    command: Command,
    options: ExecutionOptions = {},
  ): ExecutionResult {
    const [executable, ...args] = command;
    const inherited = options.output === "inherit";

    if (options.output === "tee") {
      // Only `executeAsync` relays output as it prints, so a blocking run cannot honor it.
      return {
        failure: { message: 'output "tee" needs executeAsync' },
        status: ABNORMAL_EXIT_STATUS,
        stderr: "",
        stdout: "",
        timedOut: false,
      };
    }

    // Typed as strings, but null when not piped or never started.
    let completion: Pick<
      SpawnSyncReturns<string>,
      "error" | "signal" | "status"
    > & {
      stderr: null | string;
      stdout: null | string;
    };
    let descriptor: number | undefined;

    try {
      descriptor =
        typeof options.output === "object"
          ? fs.openSync(options.output.file, "w")
          : undefined;
      completion = spawnSync(executable, args, {
        cwd: options.cwd,
        encoding: "utf8",
        env:
          options.replaceEnvironment === true
            ? { ...options.env }
            : { ...process.env, ...options.env },
        input: options.input,
        maxBuffer: options.maxBuffer ?? MAXIMUM_CAPTURED_BYTES,
        stdio: [
          options.input === undefined
            ? inherited
              ? "inherit"
              : "ignore"
            : "pipe",
          inherited ? "inherit" : (descriptor ?? "pipe"),
          inherited ? "inherit" : "pipe",
        ],
        timeout: options.timeout,
      });
    } catch (error_: unknown) {
      // Anything thrown while setting the run up, such as a refused argument or a file that cannot be written.
      completion = {
        error: error_ instanceof Error ? error_ : new Error(String(error_)),
        signal: null,
        status: null,
        stderr: "",
        stdout: "",
      };
    } finally {
      if (descriptor !== undefined) {
        fs.closeSync(descriptor);
      }
    }

    const error = completion.error as NodeJS.ErrnoException | undefined;

    return {
      ...(error === undefined
        ? completion.signal === null
          ? {}
          : {
              failure: { message: `terminated by signal ${completion.signal}` },
            }
        : {
            failure: {
              ...(error.code === undefined ? {} : { code: error.code }),
              message: error.message,
            },
          }),
      stderr: completion.stderr ?? "",
      stdout: completion.stdout ?? "",
      timedOut: error?.code === "ETIMEDOUT",
      // A negative status is libuv's code for a process that never started.
      status:
        completion.status !== null && completion.status >= 0
          ? completion.status
          : ABNORMAL_EXIT_STATUS,
    };
  }

  /** Runs a command to completion without blocking. Never rejects. */
  public async executeAsync(
    command: Command,
    options: ExecutionOptions = {},
  ): Promise<ExecutionResult> {
    const progress: ExecutionProgress = {
      cap: options.maxBuffer ?? MAXIMUM_CAPTURED_BYTES,
      relay: options.output === "tee",
      stderr: "",
      stdout: "",
      timedOut: false,
    };
    let child: ChildProcess | undefined;
    let descriptor: number | undefined;
    let timer: NodeJS.Timeout | undefined;

    try {
      descriptor = this.openOutput(options);
      child = this.startChild(command, options, descriptor);
      timer = this.armTimeout(child, progress, options.timeout);

      await this.collect(child, progress, options.input);

      return this.finish(child, progress);
    } catch (error: unknown) {
      return await this.fail(child, progress, error);
    } finally {
      clearTimeout(timer);
      this.closeOutput(descriptor);
    }
  }

  /** Runs a command and throws unless it exits 0, as `set -e` would. */
  public executeOrThrow(
    command: Command,
    options: ExecutionOptions = {},
  ): ExecutionResult {
    const result = this.execute(command, options);

    requireSuccess(result, commandLine(command));

    return result;
  }

  /**
   * Starts a command that outlives this process, without waiting. Never throws:
   * a command that never starts goes unreported.
   */
  public startDetached(command: Command): void {
    const [executable, ...args] = command;

    try {
      const child = spawn(executable, args, {
        detached: true,
        stdio: "ignore",
      });

      child.on("error", () => {});
      child.unref();
    } catch {
      // Nothing is waiting on this process, so a failure to start it is not reported.
    }
  }
}
