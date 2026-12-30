import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { CopyDataCommand } from "./copy-data.command";

import type { CopyDataOptions } from "./copy-data.types";

describe(CopyDataCommand, () => {
  const moduleOptions = {
    mocks: [ClusterJobsService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;

  /** Runs the command, and returns the service it starts Jobs with, mocked. */
  const runCommand = async (
    options?: CopyDataOptions,
  ): Promise<ClusterJobsService> => {
    const { instance, module } = await buildTestingModule(
      CopyDataCommand,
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
      CopyDataCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(CopyDataCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(CopyDataCommand, moduleOptions);
  });

  it.each([
    { mode: "merge", source: "staging", target: "production" },
    { mode: "replace", source: "staging", target: "production" },
    { mode: "merge", source: "production", target: "staging" },
    { mode: "replace", source: "production", target: "staging" },
  ])(
    "copies $source onto $target by $mode, in the cluster",
    async ({ mode, source, target }) => {
      expect.hasAssertions();

      const clusterJobs = await runCommand({
        mode,
        project: "lexico",
        source,
        target,
      });

      expect(clusterJobs.start).toHaveBeenCalledExactlyOnceWith({
        arguments: [
          "postgresql-sync",
          "--project=lexico",
          `--source=${source}`,
          `--target=${target}`,
          `--mode=${mode}`,
          "--direct",
          "--refresh-views",
        ],
        project: "lexico",
        target,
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
      source: "staging",
      table: ["entry", "author"],
      target: "production",
    });

    expect(
      vi.mocked(clusterJobs).start.mock.lastCall?.[0].arguments.slice(-3),
    ).toStrictEqual(["--table=entry", "--table=author", "--dry-run"]);
    expect(console.info).toHaveBeenLastCalledWith(
      expect.stringContaining("This is a dry run"),
    );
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
    {
      message: "--source is required: production or staging",
      name: "no source",
      options: { mode: "merge", project: "lexico", target: "production" },
    },
    {
      message: "--target is required: production or staging",
      name: "a target outside the cluster",
      options: {
        mode: "merge",
        project: "lexico",
        source: "staging",
        target: "local",
      },
    },
    {
      message: "--source and --target must differ",
      name: "one database twice",
      options: {
        mode: "merge",
        project: "lexico",
        source: "staging",
        target: "staging",
      },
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
      CopyDataCommand,
      moduleOptions,
    );

    expect(instance.parseDryRun()).toBe(true);
    expect(instance.parseMode("merge")).toBe("merge");
    expect(instance.parseProject("lexico")).toBe("lexico");
    expect(instance.parseSource("staging")).toBe("staging");
    expect(instance.parseTarget("production")).toBe("production");
    expect(
      instance.parseTable("author", instance.parseTable("entry")),
    ).toStrictEqual(["entry", "author"]);
  });
});
