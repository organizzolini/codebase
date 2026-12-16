import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { measure, planFor } from "../../../testing/run-spies";

import { describeOptions, measureTask } from "./executor.utilities";

import type { RunService } from "@codometer/core";

describe("the measure executor's utilities", () => {
  describe(describeOptions, () => {
    it("tells apart measurements that differ in any option", () => {
      expect.hasAssertions();

      const base = { config: "c.ts" };

      expect(describeOptions(base)).toBe(describeOptions({ ...base }));

      for (const changed of [
        { check: "limits" },
        { outputJson: true },
        { outputMarkdown: true },
        { config: "d.ts" },
      ]) {
        expect(describeOptions({ ...base, ...changed })).not.toBe(
          describeOptions(base),
        );
      }
    });
  });

  describe(measureTask, () => {
    it("asks for both outputs when both are set, and each from the task's own directory", async () => {
      expect.hasAssertions();

      const runService = createMock<RunService>({
        planMeasurement: async () => await Promise.resolve(planFor("a")),
        runMeasurement: () => measure("a"),
      });

      await measureTask({
        options: { config: "c.ts", outputJson: true, outputMarkdown: true },
        runService,
        task: { id: "a", root: "packages/a" },
        workspaceRoot: "/w",
      });

      expect(runService.planMeasurement).toHaveBeenCalledExactlyOnceWith(
        {
          check: undefined,
          config: path.join("/w", "packages/a", "c.ts"),
          outputJson: true,
          outputMarkdown: true,
        },
        path.join("/w", "packages/a"),
      );
    });

    it("fails a task whose command line the run refuses, naming every reason", async () => {
      expect.hasAssertions();

      const runService = createMock<RunService>({
        planMeasurement: async () =>
          await Promise.resolve({
            configurationPath: undefined,
            plan: undefined,
            rejection: {
              kind: "command-line" as const,
              reasons: ["no such check", "no such format"],
            },
          }),
      });

      await expect(
        measureTask({
          options: { config: "c.ts" },
          runService,
          task: { id: "a", root: "packages/a" },
          workspaceRoot: "/w",
        }),
      ).resolves.toStrictEqual({
        success: false,
        terminalOutput: "no such check\nno such format",
      });
    });
  });
});
