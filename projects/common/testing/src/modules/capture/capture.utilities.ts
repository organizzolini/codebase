import { expect, onTestFinished, vi } from "vitest";

import type { CapturedOutput } from "./capture.types";
import type { MockInstance } from "vitest";

// 🌎 Public Functions

/**
 * Clears `process.exitCode` for the running test, so a command's code cannot
 * leak; returns a reader. The prior code is restored after the test.
 */
export function captureExitCode(): () => typeof process.exitCode {
  const original = process.exitCode;

  onTestFinished(() => {
    process.exitCode = original;
  });
  process.exitCode = undefined;

  return readExitCode;
}

/**
 * Captures stdout and stderr for the running test, keeping writes off the real
 * streams and restoring both afterwards. Call from a test or `beforeEach`.
 */
export function captureOutput(): CapturedOutput {
  const standardOutput: string[] = [];
  const standardError: string[] = [];
  const outputSpy = vi
    .spyOn(process.stdout, "write")
    .mockImplementation((chunk: string | Uint8Array) => {
      standardOutput.push(toText(chunk));
      return true;
    });
  const errorSpy = vi
    .spyOn(process.stderr, "write")
    .mockImplementation((chunk: string | Uint8Array) => {
      standardError.push(toText(chunk));
      return true;
    });

  onTestFinished(() => {
    outputSpy.mockRestore();
    errorSpy.mockRestore();
  });

  return {
    stderr: () => standardError.join(""),
    stdout: () => standardOutput.join(""),
  };
}

/**
 * Runs the action and returns all it wrote to stdout, kept off the real
 * stream. Works outside a test too, such as in `beforeAll`.
 */
export async function captureStandardOutput(
  action: () => Promise<unknown>,
): Promise<string> {
  const chunks: string[] = [];
  const write = vi
    .spyOn(process.stdout, "write")
    .mockImplementation((chunk: string | Uint8Array) => {
      chunks.push(toText(chunk));
      return true;
    });

  try {
    await action();
  } finally {
    write.mockRestore();
  }

  return chunks.join("");
}

/**
 * Asserts that the action exits the process with code 1, then restores
 * `process.exit`.
 */
export async function expectProcessExitOne(
  action: () => Promise<void> | void,
): Promise<void> {
  mockProcessExit();

  await expect(Promise.resolve().then(action)).rejects.toThrow(
    "process.exit:1",
  );
}

/**
 * Makes `process.exit` throw `Error("process.exit:<code>")`; the spy is
 * restored after the test.
 */
export function mockProcessExit(): MockInstance<typeof process.exit> {
  const exitSpy = vi
    .spyOn(process, "exit")
    .mockImplementation((code?: null | number | string): never => {
      throw new Error(`process.exit:${code ?? 0}`);
    });

  onTestFinished(() => {
    exitSpy.mockRestore();
  });

  return exitSpy;
}

/**
 * Lets a test set whether `process.stdin` reads as a terminal, restoring the
 * real value after that test.
 */
export function mockStandardInputTerminal(): (isTerminal: boolean) => void {
  const original = Object.getOwnPropertyDescriptor(process.stdin, "isTTY");

  return (isTerminal) => {
    Object.defineProperty(process.stdin, "isTTY", {
      configurable: true,
      value: isTerminal,
      writable: true,
    });

    onTestFinished(() => {
      if (original) {
        Object.defineProperty(process.stdin, "isTTY", original);
      } else {
        Reflect.deleteProperty(process.stdin, "isTTY");
      }
    });
  };
}

/**
 * Sets environment variables for the running test, removing any given as
 * `undefined`, and restores each to its prior value afterwards.
 */
export function overrideEnvironment(
  overrides: Readonly<Record<string, string | undefined>>,
): void {
  for (const [name, value] of Object.entries(overrides)) {
    const original = process.env[name];

    onTestFinished(() => {
      setVariable(name, original);
    });
    setVariable(name, value);
  }
}

// 🔏 Private Functions

/** The exit code the process will end with, as the code under test left it. */
function readExitCode(): typeof process.exitCode {
  return process.exitCode;
}

/** Sets one environment variable, or removes it for `undefined`. */
function setVariable(name: string, value: string | undefined): void {
  if (value === undefined) {
    Reflect.deleteProperty(process.env, name);
  } else {
    process.env[name] = value;
  }
}

/** The text a stream write carried, whether it was a string or bytes. */
function toText(chunk: string | Uint8Array): string {
  return typeof chunk === "string" ? chunk : Buffer.from(chunk).toString();
}
