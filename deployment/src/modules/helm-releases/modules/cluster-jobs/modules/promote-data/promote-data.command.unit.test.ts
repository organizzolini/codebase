import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { PromoteDataCommand } from "./promote-data.command";

import type { PromoteDataOptions } from "./promote-data.types";

describe(PromoteDataCommand, () => {
  const moduleOptions = {
    mocks: [ClusterJobsService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;

  /** Runs the command, and returns the service it starts Jobs with, mocked. */
  const runCommand = async (
    options?: PromoteDataOptions,
  ): Promise<ClusterJobsService> => {
    const { instance, module } = await buildTestingModule(
      PromoteDataCommand,
      moduleOptions,
    );
    const clusterJobs = module.get(ClusterJobsService);
    vi.mocked(clusterJobs).start.mockReturnValue("started");
    await instance.run([], options);

    return clusterJobs;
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
      PromoteDataCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PromoteDataCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(PromoteDataCommand, moduleOptions);
  });

  it.each(["merge", "replace"])(
    "copies staging onto production by %s, in the cluster",
    async (mode) => {
      expect.hasAssertions();

      const clusterJobs = await runCommand({ mode, project: "lexico" });

      expect(clusterJobs.start).toHaveBeenCalledExactlyOnceWith({
        arguments: [
          "postgresql-sync",
          "--project=lexico",
          "--source=staging",
          "--target=production",
          `--mode=${mode}`,
          "--direct",
          "--refresh-views",
        ],
        project: "lexico",
        target: "production",
      });
      expect(console.info).toHaveBeenCalledExactlyOnceWith("started");
      expect(process.exitCode).toBeUndefined();
    },
  );

  it("passes on the tables to copy and a dry run", async () => {
    expect.hasAssertions();

    const clusterJobs = await runCommand({
      dryRun: true,
      mode: "merge",
      project: "lexico",
      table: ["entry", "author"],
    });

    expect(
      vi.mocked(clusterJobs).start.mock.lastCall?.[0].arguments.slice(-3),
    ).toStrictEqual(["--table=entry", "--table=author", "--dry-run"]);
  });

  it.each([
    {
      message: "--project is required",
      name: "no options",
      options: undefined,
    },
    {
      message: "--mode is required",
      name: "no mode",
      options: { project: "lexico" },
    },
    {
      message: "--mode is required",
      name: "an unknown mode",
      options: { mode: "overwrite", project: "lexico" },
    },
  ])("exits 1 and starts nothing given $name", async ({ message, options }) => {
    expect.hasAssertions();

    const clusterJobs = await runCommand(options);

    expect(clusterJobs.start).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining(message),
    );
    expect(process.exitCode).toBe(1);
  });

  it("parses each option, collecting repeated tables", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PromoteDataCommand,
      moduleOptions,
    );

    expect(instance.parseDryRun()).toBe(true);
    expect(instance.parseMode("merge")).toBe("merge");
    expect(instance.parseProject("lexico")).toBe("lexico");
    expect(
      instance.parseTable("author", instance.parseTable("entry")),
    ).toStrictEqual(["entry", "author"]);
  });
});
