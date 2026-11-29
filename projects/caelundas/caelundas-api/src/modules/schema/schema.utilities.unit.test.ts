import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { LoggerService } from "@codebase/observability";

type CommandFactoryRun = (
  module: unknown,
  options: {
    bufferLogs: boolean;
    logger: unknown;
    serviceErrorHandler?: (error: Error) => void;
  },
) => Promise<void>;

const run = vi.fn<CommandFactoryRun>().mockResolvedValue(undefined);
const loggerServiceMock = createMock<LoggerService>();

vi.mock("nest-commander", () => ({
  CommandFactory: { run },
}));

vi.mock("@codebase/observability", () => ({
  LoggerService: function LoggerService() {
    return loggerServiceMock;
  },
}));

// Mocked so the real command, which extends a `nest-commander` class this suite
// has replaced, is never loaded.
vi.mock("./schema.module", () => ({
  SchemaModule: function SchemaModule() {},
}));

describe("runSchemaCommand", () => {
  const originalExitCode = process.exitCode;

  beforeEach(() => {
    run.mockClear();
    loggerServiceMock.setContext.mockClear();
    loggerServiceMock.error.mockClear();
    process.exitCode = undefined;
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
  });

  it("runs the command factory over the schema module with a configured logger", async () => {
    expect.hasAssertions();

    const { runSchemaCommand } = await import("./schema.utilities");
    await runSchemaCommand();

    expect(loggerServiceMock.setContext).toHaveBeenCalledWith("CommandFactory");
    expect(run).toHaveBeenCalledTimes(1);
    expect(run.mock.calls[0]?.[1]).toStrictEqual(
      expect.objectContaining({ bufferLogs: true }),
    );
  });

  it("exits non-zero and logs when the command throws", async () => {
    expect.hasAssertions();

    const { runSchemaCommand } = await import("./schema.utilities");
    await runSchemaCommand();

    const serviceErrorHandler = run.mock.calls[0]?.[1].serviceErrorHandler;

    if (serviceErrorHandler === undefined) {
      throw new Error("serviceErrorHandler is undefined");
    }

    const error = new Error("💥 command exploded");
    serviceErrorHandler(error);

    expect(process.exitCode).toBe(1);
    expect(loggerServiceMock.error).toHaveBeenCalledWith(
      error.message,
      error.stack,
    );
  });
});
