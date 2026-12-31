import { ChangesService, ComparisonService, RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CompareTaskService } from "./compare-task.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(CompareTaskService, () => {
  let comparisonService: DeepMocked<ComparisonService>;
  let service: CompareTaskService;

  beforeEach(async () => {
    comparisonService = createMock<ComparisonService>();
    ({ instance: service } = await buildTestingModule(CompareTaskService, {
      providers: [
        { provide: ChangesService, useValue: createMock<ChangesService>() },
        { provide: ComparisonService, useValue: comparisonService },
        { provide: RunService, useValue: createMock<RunService>() },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CompareTaskService, {
      mocks: [ChangesService, ComparisonService, RunService],
    });

    expect(instance).toBeInstanceOf(CompareTaskService);
  });

  it("fails the task with what stopped the comparison", async () => {
    const output = captureOutput();
    comparisonService.readArguments.mockImplementation(() => {
      throw new Error("No base.");
    });

    await expect(
      service.runExecutor({
        context: { nxJsonConfiguration: {}, root: "/workspace" },
        options: { config: "codometer.config.ts" },
      }),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toBe("No base.\n");
  });
});
