import { CommandFactory } from "nest-commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureExitCode } from "@codebase/testing";

const setContextMock = vi.fn<(context: string) => void>();
const errorMock = vi.fn<(message: string, trace?: string) => void>();

vi.mock("../src/interface.module", () => ({
  InterfaceModule: function InterfaceModule() {
    return undefined;
  },
}));

vi.mock("@codebase/observability", () => ({
  LoggerService: class MockLoggerService {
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
    vi.restoreAllMocks();
  });

  it("boots the command factory on InterfaceModule with buffered logs", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);

    await import("../src/interface.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    expect(setContextMock).toHaveBeenCalledWith("CommandFactory");
    expect(runSpy).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ bufferLogs: true }),
    );
  });

  it("logs a failed command's message and fails the process", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);
    const exitCode = captureExitCode();

    await import("../src/interface.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    const options = runSpy.mock.calls[0]?.[1];
    const handler =
      typeof options === "object" && "serviceErrorHandler" in options
        ? options.serviceErrorHandler
        : undefined;
    const error = new Error("boom");
    handler?.(error);

    expect(errorMock).toHaveBeenCalledWith("boom", error.stack);
    expect(exitCode()).toBe(1);
  });
});
