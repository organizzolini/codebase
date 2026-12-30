import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureExitCode } from "../../../capture/capture.utilities";

import { COMMAND_MAIN_TIMEOUT_MS } from "./command-main.constants";

import type {
  CommandMain,
  CommandMainOptions,
  RootModule,
} from "./command-main.types";

// 🌎 Public Functions

/**
 * Checks that a main file runs its root module once with buffered logs, and
 * that a failed command is logged and fails the process.
 */
export function describeCommandMain(main: CommandMain): void {
  describe("command line main", { timeout: COMMAND_MAIN_TIMEOUT_MS }, () => {
    beforeEach(() => {
      vi.resetModules();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("runs its root module once, with buffered logs", async () => {
      const [rootModule, options] = await runMain(main);

      expect(rootModule.name).toBe(main.rootModuleName);
      expect(options.bufferLogs).toBe(true);
      expect(options.logger).toHaveProperty("context", "CommandFactory");
    });

    it("sets where its logs go before its first log", async () => {
      const [, { logger }] = await runMain(main);

      expect(Reflect.get(logger.constructor, "writesToStandardError")).toBe(
        main.logsToStandardError ?? false,
      );
    });

    it("logs a failed command and fails the process", async () => {
      const readExitCode = captureExitCode();
      const [, options] = await runMain(main);
      const log = vi.spyOn(options.logger, "error").mockReturnValue();
      const error = new Error("There is no row named Aries.");

      expect(readExitCode()).not.toBe(1);

      await options.serviceErrorHandler(error);

      expect(readExitCode()).toBe(1);
      expect(log).toHaveBeenCalledTimes(1);
      expect(log.mock.calls[0]).toContain(error.stack);
      expect(JSON.stringify(log.mock.calls[0]?.toSpliced(1, 1))).toContain(
        error.message,
      );
    });
  });
}

// 🔏 Private Functions

/** Runs the main file, answering what it gave the command factory. */
async function runMain(
  main: CommandMain,
): Promise<[RootModule, CommandMainOptions]> {
  const run = vi.spyOn(main.commandFactory, "run").mockResolvedValue();

  await main.importMain();
  await vi.waitFor(() => {
    expect(run).toHaveBeenCalledTimes(1);
  });

  const [call] = run.mock.calls;
  if (call === undefined) throw new Error("The main file ran no command line");

  return call;
}
