import { afterEach, describe, expect, it, vi } from "vitest";

import { captureExitCode } from "@codebase/testing";

import { LoggerService } from "./logger.service";
import { createCommandFactoryOptions } from "./logger.utilities";

describe(createCommandFactoryOptions, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("buffers logs under the command factory's context", () => {
    const { bufferLogs, logger } = createCommandFactoryOptions();

    expect(bufferLogs).toBe(true);
    expect(logger).toBeInstanceOf(LoggerService);
    expect(logger).toHaveProperty("context", "CommandFactory");
  });

  it("logs to standard error only when asked, before its first log", () => {
    const redirect = vi
      .spyOn(LoggerService, "logToStandardError")
      .mockReturnValue();
    const setContext = vi.spyOn(LoggerService.prototype, "setContext");

    createCommandFactoryOptions();

    expect(redirect).not.toHaveBeenCalled();

    setContext.mockClear();
    createCommandFactoryOptions({ logsToStandardError: true });

    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledBefore(setContext);
  });

  it("logs a failed command and fails the process", () => {
    const readExitCode = captureExitCode();
    const { logger, serviceErrorHandler } = createCommandFactoryOptions();
    const log = vi.spyOn(logger, "error").mockReturnValue();
    const error = new Error("There is no row named Aries.");

    serviceErrorHandler(error);

    expect(readExitCode()).toBe(1);
    expect(log).toHaveBeenCalledExactlyOnceWith(error.message, error.stack);
  });

  it("logs a refused command line only when asked", () => {
    expect(createCommandFactoryOptions()).not.toHaveProperty("errorHandler");

    const readExitCode = captureExitCode();
    const { errorHandler, logger } = createCommandFactoryOptions({
      logsRefusals: true,
    });
    const log = vi.spyOn(logger, "error").mockReturnValue();
    const refusal = new Error("unknown option '--nope'");

    errorHandler?.(refusal);

    expect(readExitCode()).toBe(1);
    expect(log).toHaveBeenCalledExactlyOnceWith(refusal);
  });
});
