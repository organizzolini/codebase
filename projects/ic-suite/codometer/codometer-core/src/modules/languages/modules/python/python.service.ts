import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  EMPTY_PYTHON_RESULT,
  MAXIMUM_REASON_LENGTH,
  MAXIMUM_RESULT_BYTES,
  NOT_STARTED_STATUSES,
  PYTHON_PROGRAM,
  PYTHON_SCRIPT_VARIABLE,
  PythonAnalysisError,
} from "./python.constants";

import type {
  AnalyzePythonArguments,
  AnalyzePythonContentsArguments,
  PythonResult,
} from "./python.types";
import type { SpawnSyncReturns } from "node:child_process";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Executes the Python analysis script and returns aggregated metrics.
 */
@Injectable()
/* v8 ignore stop */
export class PythonService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** The script, which ships beside the built code. */
  private readonly scriptPath = path.join(
    path.dirname(
      createRequire(import.meta.url).resolve("@codometer/core/package.json"),
    ),
    "src/modules/languages/modules/python/python.service.py",
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Says how a run ended without a result. Unread input gives an EPIPE error, so only the status and signal tell whether it started.
   */
  private buildRunError(
    command: string,
    { error, signal, status, stderr }: SpawnSyncReturns<string>,
  ): PythonAnalysisError {
    // With no process there is no output to read either, whatever the type says.
    if (status === null && signal === null) {
      return new PythonAnalysisError(command, String(error?.message), false);
    }

    const cause =
      error && "code" in error && error.code === "EPIPE"
        ? undefined
        : error?.message;
    // Its end alone, as a line may be as long as a result.
    const written = stderr
      .trim()
      .split("\n")
      .at(-1)
      ?.slice(-MAXIMUM_REASON_LENGTH);
    const ending =
      status === null
        ? `it was stopped by ${signal}`
        : `it exited with status ${status}`;
    const reason =
      status !== null && written && cause === undefined
        ? written
        : [ending, cause, written].filter(Boolean).join(": ");

    return new PythonAnalysisError(
      command,
      reason,
      !NOT_STARTED_STATUSES.has(status),
    );
  }

  /** Starts the script, and gives what it wrote or throws why it could not. */
  private execute(command: string, cwd: string, input: string): string {
    // Through a shell, since the command may hold arguments of its own.
    const result = spawnSync(`${command} -c "${PYTHON_PROGRAM}"`, {
      cwd,
      encoding: "utf8",
      env: { ...process.env, [PYTHON_SCRIPT_VARIABLE]: this.scriptPath },
      input,
      maxBuffer: MAXIMUM_RESULT_BYTES,
      shell: true,
    });

    if (result.status !== 0) throw this.buildRunError(command, result);

    return result.stdout;
  }

  /** Reads what the script wrote. */
  private readResult(command: string, output: string): PythonResult {
    try {
      return JSON.parse(output) as PythonResult;
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : String(error);

      throw new PythonAnalysisError(command, reason, true);
    }
  }

  /**
   * Runs the script over the files. Away from the measured folder it takes absolute paths, and its answers are turned back.
   */
  private runScript(args: AnalyzePythonArguments): PythonResult {
    const { commandDirectory, pythonFiles, workingDirectory } = args;
    const given = new Map(
      pythonFiles.map((file) => [
        commandDirectory === undefined
          ? file
          : path.resolve(workingDirectory, file),
        file,
      ]),
    );
    const output = this.execute(
      args.command,
      commandDirectory ?? workingDirectory,
      [...given.keys()].join("\n"),
    );
    const result = this.readResult(args.command, output);

    return commandDirectory === undefined
      ? result
      : {
          ...result,
          commentTokens: result.commentTokens.map((token) => ({
            ...token,
            file: given.get(token.file) ?? token.file,
          })),
        };
  }

  // 🌎 Public Methods

  /**
   * Analyzes Python files relative to the directory. The interpreter comes from configuration, since a managed environment needs `uv run python`.
   */
  analyze(args: AnalyzePythonArguments): PythonResult {
    if (args.pythonFiles.length === 0) {
      return { ...EMPTY_PYTHON_RESULT, commentTokens: [] };
    }

    return this.runScript(args);
  }

  /**
   * Analyzes Python source with no file of its own. Sources are staged in a temp directory, and run as measured files are.
   */
  analyzeContents(args: AnalyzePythonContentsArguments): PythonResult {
    if (args.contents.length === 0) {
      return { ...EMPTY_PYTHON_RESULT, commentTokens: [] };
    }

    const stagingDirectory = mkdtempSync(
      path.join(tmpdir(), "codometer-python-"),
    );

    try {
      const pythonFiles = args.contents.map((content, index) => {
        const stagedPath = path.join(stagingDirectory, `source-${index}.py`);
        writeFileSync(stagedPath, content, "utf8");
        return stagedPath;
      });

      return this.analyze({
        command: args.command,
        commandDirectory: args.commandDirectory,
        pythonFiles,
        workingDirectory: args.workingDirectory,
      });
    } finally {
      rmSync(stagingDirectory, { force: true, recursive: true });
    }
  }
}
