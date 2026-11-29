import { CommandFactory } from "nest-commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureExitCode } from "@codebase/testing";

vi.mock("./modules/graphql-schema/graphql-schema.module", () => ({
  GraphqlSchemaModule: function GraphqlSchemaModule() {
    return undefined;
  },
}));

describe("main bootstrap", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("boots the command factory on GraphqlSchemaModule", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);

    await import("./interface.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    expect(runSpy).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ logger: false }),
    );
  });

  it("prints a failed command's message and fails the process", async () => {
    const runSpy = vi.spyOn(CommandFactory, "run").mockResolvedValue(undefined);
    const stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const exitCode = captureExitCode();

    await import("./interface.main");

    await vi.waitFor(() => {
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    const options = runSpy.mock.calls[0]?.[1];
    const handler =
      typeof options === "object" && "serviceErrorHandler" in options
        ? options.serviceErrorHandler
        : undefined;
    handler?.(new Error("boom"));

    expect(stderr).toHaveBeenCalledWith("boom\n");
    expect(exitCode()).toBe(1);
  });
});
