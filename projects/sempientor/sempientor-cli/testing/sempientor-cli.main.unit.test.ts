import { CommandFactory } from "nest-commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureExitCode } from "@codebase/testing";

const setContextMock = vi.fn<(context: string) => void>();
const loggerConstructorMock = vi.fn<() => void>();
const errorMock = vi.fn<(message: string, trace?: string) => void>();
const logToStandardErrorMock = vi.fn<() => void>();

vi.mock("../src/sempientor-cli.module", () => ({
  SempientorCliModule: function SempientorCliModule() {
    return undefined;
  },
}));

vi.mock("@codebase/observability", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  LoggerService: class MockLoggerService {
    constructor() {
      loggerConstructorMock();
    }

    static logToStandardError = logToStandardErrorMock;

    error = errorMock;

    setContext = setContextMock;
  },
}));

describe("main bootstrap", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("boots command factory with buffered logs", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);

    await import("../src/sempientor-cli.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    expect(loggerConstructorMock).toHaveBeenCalledTimes(1);
    expect(setContextMock).toHaveBeenCalledWith("CommandFactory");
    expect(runSpy).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ bufferLogs: true }),
    );
  }, 15_000);

  it("sends logs to standard error before the first log, so standard output carries only a command's result", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);

    await import("../src/sempientor-cli.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    expect(logToStandardErrorMock).toHaveBeenCalledTimes(1);
    expect(logToStandardErrorMock.mock.invocationCallOrder[0]).toBeLessThan(
      loggerConstructorMock.mock.invocationCallOrder[0] ?? 0,
    );
  }, 15_000);

  it("fails the process when a command throws", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);
    const readExitCode = captureExitCode();

    await import("../src/sempientor-cli.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    const options = runSpy.mock.calls[0]?.[1];
    const serviceErrorHandler =
      typeof options === "object" && "serviceErrorHandler" in options
        ? options.serviceErrorHandler
        : undefined;
    const error = new Error("A command failed.");

    await serviceErrorHandler?.(error);

    expect(serviceErrorHandler).toBeTypeOf("function");
    expect(readExitCode()).toBe(1);
    expect(errorMock).toHaveBeenCalledWith(error.message, error.stack);
  }, 15_000);
});
