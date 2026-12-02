import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";

import { Injectable } from "@nestjs/common";

import { MAXIMUM_CAPTURED_BYTES } from "./execution.constants";
import {
  buildResult,
  commandLine,
  describeFailure,
  describeSignal,
  describeThrown,
  readText,
  requireSuccess,
  resolveEnvironment,
  resolveStdio,
} from "./execution.utilities";

import type {
  Command,
  ExecutionOptions,
  ExecutionProgress,
  ExecutionResult,
} from "./execution.types";
import type { ChildProcess } from "node:child_process";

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

  /** Closes what `openOutput` opened. */
  private closeOutput(descriptor: number | undefined): void {
    if (descriptor !== undefined) {
      fs.closeSync(descriptor);
    }
  }

  /** Collects one stream, stopping the process when it passes the cap. */
  private collect(
    child: ChildProcess,
    name: "stderr" | "stdout",
    progress: ExecutionProgress,
  ): void {
    const stream = child[name];
    let bytes = 0;

    stream?.setEncoding("utf8");
    stream?.on("data", (chunk: string) => {
      progress[name] += chunk;
      bytes += Buffer.byteLength(chunk);

      if (bytes > progress.cap && progress.failure === undefined) {
        progress.failure = { code: "ENOBUFS", message: "maxBuffer exceeded" };
        child.kill("SIGKILL");
      }
    });
  }

  /** Opens the file a `{ file }` output writes to, or returns nothing for the other modes. */
  private openOutput(options: ExecutionOptions): number | undefined {
    const output = options.output;

    return typeof output === "object"
      ? fs.openSync(output.file, "w")
      : undefined;
  }

  /** Reports a run that could not be set up, as a result rather than a throw. */
  private setupFailure(error: unknown): ExecutionResult {
    return buildResult({
      failure: describeThrown(error),
      status: null,
      stderr: "",
      stdout: "",
      timedOut: false,
    });
  }

  /** Starts a child with its streams, input, and timeout watched, and settles with what it did. */
  private async watch(
    command: Command,
    options: ExecutionOptions,
    descriptor: number | undefined,
  ): Promise<ExecutionResult> {
    const [executable, ...args] = command;
    const progress: ExecutionProgress = {
      cap: options.maxBuffer ?? MAXIMUM_CAPTURED_BYTES,
      stderr: "",
      stdout: "",
      timedOut: false,
    };

    return new Promise<ExecutionResult>((resolve) => {
      const child = spawn(executable, args, {
        cwd: options.cwd,
        env: resolveEnvironment(options),
        stdio: resolveStdio(options, descriptor),
      });
      const timer =
        options.timeout === undefined
          ? undefined
          : setTimeout(() => {
              progress.timedOut = true;
              progress.failure = { code: "ETIMEDOUT", message: "timed out" };
              child.kill("SIGKILL");
            }, options.timeout);

      this.collect(child, "stderr", progress);
      this.collect(child, "stdout", progress);
      child.stdin?.on("error", () => {});
      child.stdin?.end(options.input);
      child.on("error", (error: NodeJS.ErrnoException) => {
        progress.failure ??= describeFailure(error);
      });
      child.on("close", (status, signal) => {
        clearTimeout(timer);
        progress.failure ??= describeSignal(signal);
        resolve(buildResult({ ...progress, status }));
      });
    });
  }

  // 🌎 Public Methods

  /** Runs a command to completion and returns both output streams and the exit code. Never throws. */
  public execute(
    command: Command,
    options: ExecutionOptions = {},
  ): ExecutionResult {
    const [executable, ...args] = command;
    let descriptor: number | undefined;

    try {
      descriptor = this.openOutput(options);

      const completion = spawnSync(executable, args, {
        cwd: options.cwd,
        encoding: "utf8",
        env: resolveEnvironment(options),
        input: options.input,
        maxBuffer: options.maxBuffer ?? MAXIMUM_CAPTURED_BYTES,
        stdio: resolveStdio(options, descriptor),
        timeout: options.timeout,
      });
      const error = completion.error as NodeJS.ErrnoException | undefined;

      return buildResult({
        failure:
          error === undefined
            ? describeSignal(completion.signal)
            : describeFailure(error),
        status: completion.status,
        // Typed as strings, but null when not piped or never started.
        stderr: readText(completion.stderr),
        stdout: readText(completion.stdout),
        timedOut: error?.code === "ETIMEDOUT",
      });
    } catch (error: unknown) {
      return this.setupFailure(error);
    } finally {
      this.closeOutput(descriptor);
    }
  }

  /** Runs a command to completion without blocking. Never rejects. */
  public async executeAsync(
    command: Command,
    options: ExecutionOptions = {},
  ): Promise<ExecutionResult> {
    let descriptor: number | undefined;

    try {
      descriptor = this.openOutput(options);

      return await this.watch(command, options, descriptor);
    } catch (error: unknown) {
      return this.setupFailure(error);
    } finally {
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
   * Starts a command that keeps running after this process, and does not wait for it.
   * Never throws: a command that never starts is not reported, as nothing waits to hear it.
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
