import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GrowVolumeCommand } from "./grow-volume.command";
import { GrowVolumeService } from "./grow-volume.service";

import type { GrowVolumeOptions, PostgresVolume } from "./grow-volume.types";

describe(GrowVolumeCommand, () => {
  const moduleOptions = {
    mocks: [GrowVolumeService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;

  const small: PostgresVolume = {
    capacity: 40,
    filesystem: 39.1,
    name: "postgres-1",
    persistentVolume: "pv-1",
    requested: 96,
  };
  const grown: PostgresVolume = { ...small, capacity: 96, filesystem: 94.2 };

  /** Runs the command over a service whose check answers with `check`. */
  const runCommand = async (
    check: () => PostgresVolume,
    options?: GrowVolumeOptions,
  ): Promise<GrowVolumeService> => {
    const { instance, module } = await buildTestingModule(
      GrowVolumeCommand,
      moduleOptions,
    );
    const service = module.get(GrowVolumeService);
    vi.mocked(service).check.mockImplementation(check);
    vi.mocked(service).confirm.mockReturnValue("grew");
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

  it("grows the volume and prints its new size", async () => {
    expect.hasAssertions();

    const service = await runCommand(() => small);

    expect(service.grow).toHaveBeenCalledExactlyOnceWith(small);
    expect(console.info).toHaveBeenCalledExactlyOnceWith("grew");
    expect(process.exitCode).toBeUndefined();
  });

  it.each([
    {
      dryRun: true,
      message: "can grow to 96 GiB: df shows 39.1 GiB",
      volume: small,
    },
    { dryRun: true, message: "already has the 96 GiB", volume: grown },
    { dryRun: false, message: "already has the 96 GiB", volume: grown },
  ])(
    "stops nothing and says it $message, with dry run $dryRun",
    async ({ dryRun, message, volume }) => {
      expect.hasAssertions();

      const service = await runCommand(() => volume, { dryRun });

      expect(service.grow).not.toHaveBeenCalled();
      expect(console.info).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(message),
      );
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

    await runCommand(() => z.never({ error: "not healthy" }).parse(1));

    expect(console.error).toHaveBeenCalledExactlyOnceWith("✖ not healthy");
    expect(process.exitCode).toBe(1);
  });
});
