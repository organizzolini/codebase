import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PullRequestScreenshotsCommand } from "./pull-request-screenshots.command";
import { PullRequestScreenshotsService } from "./pull-request-screenshots.service";

describe(PullRequestScreenshotsCommand, () => {
  const originalExitCode = process.exitCode;
  const synchronize = vi.fn<PullRequestScreenshotsService["synchronize"]>();
  const moduleOptions = {
    providers: [
      { provide: PullRequestScreenshotsService, useValue: { synchronize } },
    ],
  };

  beforeEach(() => {
    synchronize.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PullRequestScreenshotsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PullRequestScreenshotsCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(PullRequestScreenshotsCommand, moduleOptions);
  });

  it.each([
    { exitCode: 0, method: "info", mode: "check", parameters: [] },
    { exitCode: 0, method: "info", mode: "write", parameters: ["write"] },
    { exitCode: 1, method: "error", mode: "check", parameters: ["check"] },
  ] as const)(
    "runs $mode and prints to $method with exit code $exitCode",
    async ({ exitCode, method, mode, parameters }) => {
      expect.hasAssertions();

      const print = vi.spyOn(console, method).mockReturnValue();
      const { instance } = await buildTestingModule(
        PullRequestScreenshotsCommand,
        moduleOptions,
      );

      synchronize.mockReturnValue({ exitCode, lines: ["one"] });

      await instance.run([...parameters]);

      expect(synchronize).toHaveBeenCalledExactlyOnceWith(mode);
      expect(print).toHaveBeenCalledExactlyOnceWith("one");
      expect(process.exitCode).toBe(exitCode);
    },
  );

  it("refuses a mode it does not know", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PullRequestScreenshotsCommand,
      moduleOptions,
    );

    await expect(instance.run(["delete"])).rejects.toThrow("Invalid option");
    expect(synchronize).not.toHaveBeenCalled();
  });
});
