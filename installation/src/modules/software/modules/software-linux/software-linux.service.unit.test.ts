import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeMachine } from "../../../../../testing/fake-machine";
import { RELEASE_ARCHIVE_TOOLS } from "../../../release-archives/release-archives.constants";
import { ReleaseArchivesService } from "../../../release-archives/release-archives.service";
import { SoftwareDatabaseService } from "../software-database/software-database.service";
import { SoftwarePythonService } from "../software-python/software-python.service";
import { StepTimerService } from "../step-timer/step-timer.service";

import { SoftwareLinuxService } from "./software-linux.service";

import type { DeepMocked } from "@golevelup/ts-vitest";
import type { MockInstance } from "vitest";

/** The steps Linux runs, as mocks, with the service built over them. */
interface Steps {
  commands: string[];
  database: DeepMocked<SoftwareDatabaseService>;
  info: MockInstance<Console["info"]>;
  python: DeepMocked<SoftwarePythonService>;
  releases: DeepMocked<ReleaseArchivesService>;
  service: SoftwareLinuxService;
}

/** Builds the service over a Linux machine, with the given command lines failing. */
async function createSteps(failing: string[] = []): Promise<Steps> {
  const database = createMock<SoftwareDatabaseService>();
  const python = createMock<SoftwarePythonService>();
  const releases = createMock<ReleaseArchivesService>();
  const info = vi.spyOn(console, "info").mockReturnValue(undefined);
  const { commands, providers } = createFakeMachine({
    platform: "linux",
    responses: Object.fromEntries(failing.map((line) => [line, { status: 1 }])),
  });
  const { module } = await buildTestingModule(SoftwareLinuxService, {
    providers: [
      { provide: ReleaseArchivesService, useValue: releases },
      { provide: SoftwarePythonService, useValue: python },
      { provide: SoftwareDatabaseService, useValue: database },
      StepTimerService,
      ...providers,
    ],
  });

  return {
    commands,
    database,
    info,
    python,
    releases,
    service: await module.resolve(SoftwareLinuxService),
  };
}

describe(SoftwareLinuxService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareLinuxService, {
      mocks: [
        ReleaseArchivesService,
        SoftwarePythonService,
        SoftwareDatabaseService,
        StepTimerService,
        ExecutionService,
      ],
    });

    expect(instance).toBeInstanceOf(SoftwareLinuxService);
  });

  it("installs every release tool, then Python, its environment, and the database tools", async () => {
    const steps = await createSteps();

    await steps.service.installLinuxTools();

    for (const tool of RELEASE_ARCHIVE_TOOLS) {
      expect(steps.releases.install).toHaveBeenCalledWith(tool);
    }

    expect(steps.python.installPythonThroughUv).toHaveBeenCalledWith();
    expect(steps.commands).toStrictEqual([
      "uv sync --project configuration/python",
      "uv tool install linode-cli",
    ]);
    expect(steps.database.installSquawk).toHaveBeenCalledWith();
    expect(steps.database.installPostgres).toHaveBeenCalledWith();
    expect(steps.info).not.toHaveBeenCalledWith(
      expect.stringContaining("was not installed"),
    );
  });

  it("starts the installs that need nothing first without waiting for each other", async () => {
    const steps = await createSteps();
    let finishReleases = (): void => {};

    steps.releases.install.mockReturnValue(
      new Promise<void>((resolve) => {
        finishReleases = resolve;
      }),
    );

    const installing = steps.service.installLinuxTools();

    expect(steps.releases.install).toHaveBeenCalledTimes(
      RELEASE_ARCHIVE_TOOLS.length,
    );
    expect(steps.database.installSquawk).toHaveBeenCalledWith();
    expect(steps.database.installPostgres).toHaveBeenCalledWith();
    // Python comes from uv, which is still installing.
    expect(steps.python.installPythonThroughUv).not.toHaveBeenCalled();

    finishReleases();
    await installing;

    expect(steps.python.installPythonThroughUv).toHaveBeenCalledWith();
  });

  it("prints how long each step took", async () => {
    const steps = await createSteps();

    await steps.service.installLinuxTools();

    for (const { name } of RELEASE_ARCHIVE_TOOLS) {
      expect(steps.info).toHaveBeenCalledWith(
        expect.stringMatching(
          new RegExp(String.raw`^⏱️ {2}${name}: \d+\.\ds$`, "u"),
        ),
      );
    }
  });

  it("warns about a failed tool and carries on with the rest", async () => {
    const steps = await createSteps();

    steps.releases.install.mockImplementation(async (tool) => {
      await Promise.resolve();

      if (tool.name === "trivy") {
        throw new Error("offline");
      }
    });

    await steps.service.installLinuxTools();

    expect(steps.info).toHaveBeenCalledWith(
      expect.stringContaining("trivy was not installed (Error: offline)"),
    );
    expect(steps.releases.install).toHaveBeenCalledTimes(
      RELEASE_ARCHIVE_TOOLS.length,
    );
    expect(steps.database.installPostgres).toHaveBeenCalledWith();
  });

  it("warns when the Python environment cannot be synced", async () => {
    const steps = await createSteps(["uv sync --project configuration/python"]);

    await steps.service.installLinuxTools();

    expect(steps.info).toHaveBeenCalledWith(
      expect.stringContaining("The Python environment was not installed"),
    );
    expect(steps.database.installPostgres).toHaveBeenCalledWith();
  });

  it("installs PostgreSQL even when squawk fails, and warns about each failure", async () => {
    const steps = await createSteps();

    steps.python.installPythonThroughUv.mockRejectedValue(
      new Error("no network"),
    );
    steps.database.installSquawk.mockRejectedValue(new Error("pnpm failed"));
    steps.database.installPostgres.mockRejectedValue(
      new Error("apt-get is not usable here"),
    );

    await steps.service.installLinuxTools();

    expect(steps.info).toHaveBeenCalledWith(
      expect.stringContaining("Python was not installed (Error: no network)"),
    );
    expect(steps.info).toHaveBeenCalledWith(
      expect.stringContaining("squawk was not installed (Error: pnpm failed)"),
    );
    expect(steps.info).toHaveBeenCalledWith(
      expect.stringContaining("PostgreSQL 18 was not installed"),
    );
  });
});
