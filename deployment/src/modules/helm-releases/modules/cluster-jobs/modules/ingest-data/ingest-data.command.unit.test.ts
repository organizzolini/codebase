import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { IngestDataCommand } from "./ingest-data.command";

import type { IngestDataOptions } from "./ingest-data.types";

describe(IngestDataCommand, () => {
  const moduleOptions = {
    mocks: [ClusterJobsService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;

  /** Runs the command, and returns the service it starts Jobs with, mocked. */
  const runCommand = async (
    given: string[],
    options?: IngestDataOptions,
  ): Promise<ClusterJobsService> => {
    const { instance, module } = await buildTestingModule(
      IngestDataCommand,
      moduleOptions,
    );
    const clusterJobs = module.get(ClusterJobsService);
    vi.mocked(clusterJobs).start.mockReturnValue("started");
    await instance.run(given, options);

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
      IngestDataCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(IngestDataCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(IngestDataCommand, moduleOptions);
  });

  it("starts the command against the named database and prints how to follow it", async () => {
    expect.hasAssertions();

    const clusterJobs = await runCommand(["draw", "--verbose"], {
      project: "meanderaw",
      set: ["DRAW_EDGE_BUDGET=16", "NOTE=a=b"],
      target: "production",
    });

    expect(clusterJobs.start).toHaveBeenCalledExactlyOnceWith({
      arguments: ["draw", "--verbose"],
      project: "meanderaw",
      settings: { DRAW_EDGE_BUDGET: "16", NOTE: "a=b" },
      target: "production",
    });
    expect(console.info).toHaveBeenCalledExactlyOnceWith("started");
    expect(process.exitCode).toBeUndefined();
  });

  it.each([
    {
      given: ["draw"],
      message: "--project is required",
      name: "no options",
      options: undefined,
    },
    {
      given: ["draw"],
      message: "--target is required: production or staging",
      name: "no target",
      options: { project: "meanderaw" },
    },
    {
      given: ["draw"],
      message: "--target is required: production or staging",
      name: "an unknown target",
      options: { project: "meanderaw", target: "local" },
    },
    {
      given: ["draw"],
      message: "--project must be a project's name",
      name: "a project that is not a name",
      options: { project: "../x", target: "staging" },
    },
    {
      given: [],
      message: "name the command to run after --",
      name: "no command",
      options: { project: "meanderaw", target: "staging" },
    },
    {
      given: ["draw"],
      message: "--set must be NAME=value",
      name: "a malformed setting",
      options: { project: "meanderaw", set: ["budget"], target: "staging" },
    },
  ])(
    "exits 1 and starts nothing given $name",
    async ({ given, message, options }) => {
      expect.hasAssertions();

      const clusterJobs = await runCommand(given, options);

      expect(clusterJobs.start).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(message),
      );
      expect(process.exitCode).toBe(1);
    },
  );

  it("parses each option, collecting repeated settings", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      IngestDataCommand,
      moduleOptions,
    );

    expect(instance.parseProject("lexico")).toBe("lexico");
    expect(instance.parseTarget("staging")).toBe("staging");
    expect(instance.parseSet("B=2", instance.parseSet("A=1"))).toStrictEqual([
      "A=1",
      "B=2",
    ]);
  });
});
