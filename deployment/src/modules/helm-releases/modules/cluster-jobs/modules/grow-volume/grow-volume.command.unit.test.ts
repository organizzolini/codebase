import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GrowVolumeCommand } from "./grow-volume.command";
import { GrowVolumeService } from "./grow-volume.service";

import type { GrowVolumeOptions } from "./grow-volume.types";

describe(GrowVolumeCommand, () => {
  const moduleOptions = {
    mocks: [GrowVolumeService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;

  /** Runs the command over a service that answers with `grow`. */
  const runCommand = async (
    grow: () => string,
    options?: GrowVolumeOptions,
  ): Promise<GrowVolumeService> => {
    const { instance, module } = await buildTestingModule(
      GrowVolumeCommand,
      moduleOptions,
    );
    const service = module.get(GrowVolumeService);
    vi.mocked(service).grow.mockImplementation(grow);
    await instance.run([], options);

    return service;
  };

  beforeEach(() => {
    process.exitCode = undefined;
    vi.spyOn(console, "info").mockReturnValue(undefined);
    vi.spyOn(console, "error").mockReturnValue(undefined);
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      GrowVolumeCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(GrowVolumeCommand);
    expect(instance.parseDryRun()).toBe(true);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(GrowVolumeCommand, moduleOptions);
  });

  it.each([
    { isDryRun: false, options: undefined },
    { isDryRun: true, options: { dryRun: true } },
  ])(
    "prints what the service says, with dry run $isDryRun",
    async ({ isDryRun, options }) => {
      expect.hasAssertions();

      const service = await runCommand(() => "grew", options);

      expect(service.grow).toHaveBeenCalledExactlyOnceWith(isDryRun);
      expect(console.info).toHaveBeenCalledExactlyOnceWith("grew");
      expect(process.exitCode).toBeUndefined();
    },
  );

  it("exits 1 with the reason it failed", async () => {
    expect.hasAssertions();

    await runCommand(() => {
      throw new Error("a Job is running");
    });

    expect(console.error).toHaveBeenCalledExactlyOnceWith("a Job is running");
    expect(process.exitCode).toBe(1);
  });

  it("exits 1 with a readable message for an answer it cannot use", async () => {
    expect.hasAssertions();

    await runCommand(() => z.string({ error: "not healthy" }).parse(1));

    expect(console.error).toHaveBeenCalledExactlyOnceWith("✖ not healthy");
    expect(process.exitCode).toBe(1);
  });
});
