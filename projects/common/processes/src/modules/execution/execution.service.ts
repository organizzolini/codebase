import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { Injectable } from "@nestjs/common";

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
  SpawnOptions,
  SpawnSyncReturns,
} from "node:child_process";

/**
 * Runs child processes: blocking, non-blocking, or throwing on failure.
 *
 * The only place a project touches `node:child_process`, so a test replaces
 * one class and never a module. Only the `OrThrow` and `require` methods throw.
 */
@Injectable()
export class ExecutionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Assembles a result, reporting a process that never started or was signalled as status 1. */
  private buildResult(
    progress: ExecutionProgress,
    status: null | number,
    failure: ExecutionFailure | undefined,
  ): ExecutionResult {
    const { deadline, stderr, stdout } = progress;
    const timedOut = deadline?.aborted === true;
    const reason =
      progress.failure ??
      (timedOut ? { code: "ETIMEDOUT", message: "timed out" } : failure);

    return {
      ...(reason === undefined ? {} : { failure: reason }),
      stderr,
      stdout,
      timedOut,
      // Negative is libuv's code for never started. A failed run is never 0:
      // a process can exit before the cap or the deadline stops it.
      status:
        status !== null && status >= (reason === undefined ? 0 : 1)
          ? status
          : ABNORMAL_EXIT_STATUS,
    };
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

  /** A child's folder, environment, deadline and three standard streams. */
  private resolveSpawnOptions(
    options: ExecutionOptions,
    descriptor: number | undefined,
    deadline: AbortSignal | undefined,
  ): SpawnOptions {
    const inherited = options.output === "inherit";
    const input =
      options.input === undefined
        ? inherited || options.output === "tee"
          ? "inherit"
          : "ignore"
        : "pipe";

    return {
      cwd: options.cwd,
      detached: options.group === true,
      env: {
        ...(options.replaceEnvironment === true ? {} : process.env),
        ...options.env,
      },
      killSignal: "SIGKILL",
      signal: deadline,
      stdio: [
        input,
        inherited ? "inherit" : (descriptor ?? "pipe"),
        inherited ? "inherit" : "pipe",
      ],
    };
  }

  /** Kills a child that is still running and waits for it to close, so no process outlives the run. */
  private async settle(
    child: ChildProcess | undefined,
    deadline: AbortSignal | undefined,
  ): Promise<void> {
    if (
      child?.pid === undefined ||
      child.exitCode !== null ||
      child.signalCode !== null
    ) {
      return;
    }

    // A passed deadline has already killed the child.
    if (deadline?.aborted !== true) {
      child.kill("SIGKILL");
    }

    try {
      await once(child, "close");
    } catch {
      // A child that reports an error is already reported by the failure that brought us here.
    }
  }

  /** Keeps a child's errors handled, and ends its own group, if it has one, when this process exits. */
  private watch(child: ChildProcess, { group }: ExecutionOptions): void {
    // Stays after the run settles, so a late error is never unhandled.
    child.on("error", () => {});

    const { pid } = child;

    if (group !== true || pid === undefined) {
      return;
    }

    const endOnExit = (): void => {
      try {
        process.kill(-pid, "SIGKILL");
      } catch {
        // Nothing of the group is left.
      }
    };

    process.once("exit", endOnExit);
    child.once("close", () => {
      process.removeListener("exit", endOnExit);
    });
  }

  // 🌎 Public Methods

  /** Writes a command as one line, for messages. */
  public commandLine(command: Command): string {
    return command.join(" ");
  }

  /**
   * Says what went wrong, from anything a failed step threw.
   * @returns Its message, or the thrown value as text.
   */
  public describeError(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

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
        env: {
          ...(options.replaceEnvironment === true ? {} : process.env),
          ...options.env,
        },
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

    const error: NodeJS.ErrnoException | undefined = completion.error;

    return {
      ...(error === undefined
        ? completion.signal === null
          ? {}
          : {
              failure: {
                message: `terminated by signal ${completion.signal}`,
                signal: completion.signal,
              },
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
      // Never 0 for a failed run, as in `buildResult`.
      status:
        completion.status !== null &&
        completion.status >= (error === undefined ? 0 : 1)
          ? completion.status
          : ABNORMAL_EXIT_STATUS,
    };
  }

  /** Runs a command to completion without blocking. Never rejects. */
  public async executeAsync(
    command: Command,
    options: ExecutionOptions = {},
  ): Promise<ExecutionResult> {
    const [executable, ...args] = command;
    const { input, output, timeout } = options;
    const progress: ExecutionProgress = {
      cap: options.maxBuffer ?? MAXIMUM_CAPTURED_BYTES,
      relay: output === "tee",
      stderr: "",
      stdout: "",
    };
    let child: ChildProcess | undefined;
    let descriptor: number | undefined;

    try {
      descriptor =
        typeof output === "object" ? fs.openSync(output.file, "w") : undefined;
      progress.deadline =
        timeout === undefined ? undefined : AbortSignal.timeout(timeout);
      child = spawn(
        executable,
        args,
        this.resolveSpawnOptions(options, descriptor, progress.deadline),
      );

      this.watch(child, options);

      // A process that never starts, or passes its deadline, rejects `once` with its error.
      await Promise.all([
        once(child, "close"),
        this.drain(child, "stderr", progress),
        this.drain(child, "stdout", progress),
        this.feed(child, input),
      ]);

      return this.buildResult(
        progress,
        child.exitCode,
        child.signalCode === null
          ? undefined
          : {
              message: `terminated by signal ${child.signalCode}`,
              signal: child.signalCode,
            },
      );
    } catch (error: unknown) {
      await this.settle(child, progress.deadline);

      return this.buildResult(progress, null, this.describeThrown(error));
    } finally {
      if (descriptor !== undefined) {
        fs.closeSync(descriptor);
      }
    }
  }

  /** Runs a command without blocking, and rejects unless it exits 0. */
  public async executeAsyncOrThrow(
    command: Command,
    options: ExecutionOptions = {},
  ): Promise<ExecutionResult> {
    const result = await this.executeAsync(command, options);

    this.requireSuccess(result, this.commandLine(command));

    return result;
  }

  /** Runs a command and throws unless it exits 0, as `set -e` would. */
  public executeOrThrow(
    command: Command,
    options: ExecutionOptions = {},
  ): ExecutionResult {
    const result = this.execute(command, options);

    this.requireSuccess(result, this.commandLine(command));

    return result;
  }

  /** This process's environment, less the variables named. */
  public readEnvironmentWithout(names: ReadonlySet<string>): NodeJS.ProcessEnv {
    return Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !names.has(name)),
    );
  }

  /**
   * Returns a finished process's stdout, or throws naming the failed command,
   * as `set -e` did in the shell scripts these commands replace.
   */
  public requireSuccess(result: ExecutionResult, line: string): string {
    if (result.status !== 0) {
      const detail = result.stderr.trim() || (result.failure?.message ?? "");

      throw new Error(
        `❌ ${line} exited ${String(result.status)}${detail === "" ? "" : `: ${detail}`}`,
      );
    }

    return result.stdout;
  }

  /**
   * Returns a required variable's value, or fails naming it when unset or
   * empty, as the shell scripts' `${NAME:?}` did.
   */
  public requireVariable(name: string, value: string | undefined): string {
    if (value === undefined || value === "") {
      throw new Error(`❌ ${name} is unset`);
    }

    return value;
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

  /**
   * What a command wrote to standard error, then why it never ran or was
   * stopped, as a command that is not installed prints nothing.
   */
  public stderrOf(result: Pick<ExecutionResult, "failure" | "stderr">): string {
    return `${result.stderr}${result.failure?.message ?? ""}`;
  }
}
