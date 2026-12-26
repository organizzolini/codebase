import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasurementService } from "../measurement/measurement.service";

import { isolateNxEnvironment } from "./side-measurement.constants";
import { SideMeasurementService } from "./side-measurement.service";

/** The outcome a side writes when measuring rejects with `error`. */
async function outcomeOf(error: (root: string) => unknown): Promise<unknown> {
  const root = mkdtempSync(path.join(tmpdir(), "codependix-side-"));
  const request = path.join(root, "request.json");
  const output = path.join(root, "output.json");
  writeFileSync(
    request,
    JSON.stringify({
      configurationPath: "c.json",
      directories: [],
      workspaceRoot: root,
    }),
  );
  const measurementService = createMock<MeasurementService>();
  measurementService.measure.mockRejectedValue(error(root));
  const { instance } = await buildTestingModule(SideMeasurementService, {
    providers: [{ provide: MeasurementService, useValue: measurementService }],
  });

  await instance.measure([request, output]);

  return JSON.parse(readFileSync(output, "utf8"));
}

describe(SideMeasurementService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      mocks: [MeasurementService],
    });

    expect(instance).toBeInstanceOf(SideMeasurementService);
  });

  it.each([
    [
      "an error",
      (root: string) => new Error(`${root}/packages/app is broken`),
      "packages/app is broken",
    ],
    ["anything else thrown", () => "stopped", "stopped"],
  ])(
    "writes %s as its failure, paths told from its root",
    async (_case, error, failure) => {
      await expect(outcomeOf(error)).resolves.toStrictEqual({ failure });
    },
  );

  it("writes the folders a selection names, measuring nothing", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "codependix-side-"));
    const request = path.join(root, "request.json");
    const output = path.join(root, "output.json");
    writeFileSync(
      request,
      JSON.stringify({
        configurationPath: "c.json",
        directories: [],
        selection: { projects: "app" },
        workspaceRoot: root,
      }),
    );
    const matches = [{ entry: "app", roots: ["packages/app"] }];
    const measurementService = createMock<MeasurementService>();
    measurementService.matchSelection.mockResolvedValue(matches);
    const { instance } = await buildTestingModule(SideMeasurementService, {
      providers: [
        { provide: MeasurementService, useValue: measurementService },
      ],
    });

    await instance.measure([request, output]);

    expect(JSON.parse(readFileSync(output, "utf8"))).toStrictEqual({
      matches,
    });
    expect(measurementService.measure).not.toHaveBeenCalled();
  });

  it("drops every inherited Nx variable and points Nx at the side", () => {
    const environment: NodeJS.ProcessEnv = {
      HOME: "/home",
      NX_TASK_TARGET_PROJECT: "app",
      NX_WORKSPACE_ROOT: "/checkout",
    };

    isolateNxEnvironment(environment, "/side");

    expect(environment).toStrictEqual({
      HOME: "/home",
      NX_CACHE_DIRECTORY: "/side/.nx/cache",
      NX_DAEMON: "false",
      NX_WORKSPACE_DATA_DIRECTORY: "/side/.nx/workspace-data",
      NX_WORKSPACE_ROOT_PATH: "/side",
    });
  });
});
