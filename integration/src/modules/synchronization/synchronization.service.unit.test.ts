import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { expectProcessExitOne } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SynchronizationService } from "./synchronization.service";

import type { SynchronizationMode } from "./synchronization.types";
import type { LoggerService } from "@codebase/observability";

describe(SynchronizationService, () => {
  const loggerService = createMock<LoggerService>();
  const synchronize = vi.fn<(mode: SynchronizationMode) => Promise<boolean>>();

  /** Runs a command whose Nx target is `example` with these arguments. */
  async function run(...passedParameters: string[]): Promise<void> {
    await new SynchronizationService().run({
      command: { synchronizationLabel: "example", synchronize },
      loggerService,
      passedParameters,
    });
  }

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SynchronizationService);

    expect(instance).toBeInstanceOf(SynchronizationService);
  });

  it.each([
    { mode: "check", parameters: [] },
    { mode: "check", parameters: ["check"] },
    { mode: "write", parameters: ["write"] },
  ])("synchronizes in $mode mode given $parameters", async (scenario) => {
    synchronize.mockResolvedValue(true);

    await run(...scenario.parameters);

    expect(synchronize).toHaveBeenCalledExactlyOnceWith(scenario.mode);
  });

  it("exits 1 when the command reports drift", async () => {
    synchronize.mockResolvedValue(false);

    await expectProcessExitOne(async () => run("check"));

    expect(synchronize).toHaveBeenCalledExactlyOnceWith("check");
  });

  it("exits 1 on an unknown mode without synchronizing", async () => {
    await expectProcessExitOne(async () => run("invalid-mode"));

    expect(synchronize).not.toHaveBeenCalled();
    expect(loggerService.error).toHaveBeenCalledWith(
      "🚦 Rejected an unusable mode",
      undefined,
      {
        mode: "invalid-mode",
        usage: "nx run integration:example (or integration:example:write)",
      },
    );
  });
});
