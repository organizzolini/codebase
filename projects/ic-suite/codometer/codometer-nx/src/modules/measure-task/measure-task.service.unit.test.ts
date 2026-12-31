import path from "node:path";

import { RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { measureDirectoryFor } from "../../../testing/run-spies";
import { WeighedFilesService } from "../weighed-files/weighed-files.service";

import { MeasureTaskService } from "./measure-task.service";

import type { MeasureExecutorOptions } from "./measure-task.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

describe(MeasureTaskService, () => {
  let runService: DeepMocked<RunService>;
  let service: MeasureTaskService;
  let weighedFilesService: DeepMocked<WeighedFilesService>;

  beforeEach(async () => {
    runService = createMock<RunService>();
    weighedFilesService = createMock<WeighedFilesService>();
    ({ instance: service } = await buildTestingModule(MeasureTaskService, {
      providers: [
        { provide: RunService, useValue: runService },
        { provide: WeighedFilesService, useValue: weighedFilesService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasureTaskService, {
      mocks: [RunService, WeighedFilesService],
    });

    expect(instance).toBeInstanceOf(MeasureTaskService);
  });

  describe("groupTasks", () => {
    /** Groups two tasks, `a` and `b`, asking for the given options. */
    function group(
      a: MeasureExecutorOptions,
      b: MeasureExecutorOptions,
    ): ReturnType<MeasureTaskService["groupTasks"]> {
      return service.groupTasks(
        {
          tasks: {
            a: { target: { project: "a" } },
            b: { target: { project: "b" } },
          },
        },
        { a, b },
        a,
        {
          projectGraph: {
            nodes: {
              a: { data: { root: "packages/a" } },
              b: { data: { root: "packages/b" } },
            },
          },
          root: "/w",
        },
      );
    }

    it("puts tasks that ask for the same measurement together", () => {
      expect.hasAssertions();

      const options = { config: "c.ts" };

      expect(group(options, { ...options, outputJson: false })).toStrictEqual({
        failures: {},
        groups: [
          {
            options,
            tasks: [
              { id: "a", outputs: [], root: "packages/a" },
              { id: "b", outputs: [], root: "packages/b" },
            ],
          },
        ],
      });
    });

    it.each([
      { check: "limits" },
      { outputJson: true },
      { outputMarkdown: true },
      { config: "d.ts" },
      { skipBuildCheck: true },
    ])("tells apart measurements that differ by %o", (changed) => {
      expect.hasAssertions();

      const options = { config: "c.ts" };

      expect(group(options, { ...options, ...changed }).groups).toHaveLength(2);
    });
  });

  describe("measureTask", () => {
    it("asks for both outputs when both are set, and each from the task's own directory", async () => {
      expect.hasAssertions();

      runService.measureDirectory.mockImplementationOnce(
        async () => await Promise.resolve(measureDirectoryFor("a")),
      );

      await service.measureTask({
        options: { config: "c.ts", outputJson: true, outputMarkdown: true },
        task: { id: "a", outputs: [], root: "packages/a" },
        workspaceRoot: "/w",
      });

      expect(runService.measureDirectory).toHaveBeenCalledExactlyOnceWith(
        {
          check: undefined,
          config: path.join("/w", "packages/a", "c.ts"),
          outputJson: true,
          outputMarkdown: true,
        },
        path.join("/w", "packages/a"),
      );
    });

    it("fails a task whose command line the run refuses, with the rejection text", async () => {
      expect.hasAssertions();

      runService.measureDirectory.mockImplementationOnce(
        async () =>
          await Promise.resolve({
            failed: true,
            failure: undefined,
            report: "no such check\nno such format",
            run: undefined,
            start: {
              configurationPath: undefined,
              plan: undefined,
              rejection: {
                kind: "command-line" as const,
                reasons: ["no such check", "no such format"],
              },
            },
          }),
      );

      await expect(
        service.measureTask({
          options: { config: "c.ts" },
          task: { id: "a", outputs: [], root: "packages/a" },
          workspaceRoot: "/w",
        }),
      ).resolves.toStrictEqual({
        success: false,
        terminalOutput: "no such check\nno such format",
      });
    });

    it("fails a task whose measurement faulted, with the fault's message", async () => {
      expect.hasAssertions();

      runService.measureDirectory.mockImplementationOnce(
        async () =>
          await Promise.resolve({
            ...measureDirectoryFor("a"),
            failed: true,
            failure: new Error("empty target"),
            report: "empty target",
            run: undefined,
          }),
      );

      await expect(
        service.measureTask({
          options: { config: "c.ts" },
          task: { id: "a", outputs: [], root: "packages/a" },
          workspaceRoot: "/w",
        }),
      ).resolves.toStrictEqual({
        success: false,
        terminalOutput: "empty target",
      });
    });

    it("fails a task whose planning throws, naming the error", async () => {
      expect.hasAssertions();

      runService.measureDirectory.mockImplementationOnce(
        async () => await Promise.reject(new Error("loader crashed")),
      );

      await expect(
        service.measureTask({
          options: { config: "c.ts" },
          task: { id: "a", outputs: [], root: "packages/a" },
          workspaceRoot: "/w",
        }),
      ).resolves.toStrictEqual({
        success: false,
        terminalOutput: "loader crashed",
      });
    });
  });

  describe("what a task weighs", () => {
    /** Measures `a` after two tasks, under these options. */
    async function measure(
      options: Partial<MeasureExecutorOptions>,
    ): ReturnType<MeasureTaskService["measureTask"]> {
      runService.measureDirectory.mockResolvedValue(measureDirectoryFor("a"));

      return service.measureTask({
        options: { config: "c.ts", ...options },
        task: { id: "a", outputs: ["dist/a"], root: "packages/a" },
        workspaceRoot: "/w",
      });
    }

    it.each([{ check: "weigh" }, { outputJson: true }])(
      "must have been built, given %o",
      async (options) => {
        expect.hasAssertions();

        weighedFilesService.checkBuilt.mockRejectedValue(
          new Error("not built"),
        );

        await expect(measure(options)).resolves.toStrictEqual({
          success: false,
          terminalOutput: "not built",
        });
        expect(weighedFilesService.checkBuilt).toHaveBeenCalledExactlyOnceWith({
          configurationPath: path.join("/w", "packages/a", "c.ts"),
          outputs: ["dist/a"],
          projectRoot: "packages/a",
          workspaceRoot: "/w",
        });
        expect(runService.measureDirectory).not.toHaveBeenCalled();
      },
    );

    it.each([{ check: "limits" }, { check: "weigh", skipBuildCheck: true }])(
      "is not asked of %o",
      async (options) => {
        expect.hasAssertions();

        await expect(measure(options)).resolves.toMatchObject({
          success: true,
        });
        expect(weighedFilesService.checkBuilt).not.toHaveBeenCalled();
      },
    );
  });

  describe("resolveTask", () => {
    it("lists what every task before it writes, however far, in either form of Nx's graph", () => {
      expect.hasAssertions();

      const task = (
        target: string,
        ...outputs: string[]
      ): {
        outputs: string[];
        target: { project: string; target: string };
      } => ({
        outputs,
        target: { project: "a", target },
      });

      expect(
        service.resolveTask({
          context: {
            projectName: "a",
            projectsConfigurations: { projects: { a: { root: "packages/a" } } },
            root: "/w",
            targetName: "measure",
            taskGraph: {
              dependencies: {
                "a:build": ["a:generate"],
                "a:measure:check": [{ id: "a:build" }],
              },
              tasks: {
                "a:build": task("build", "dist/a", "!dist/a/cache"),
                "a:generate": task("generate", "generated"),
                "a:measure:check": task("measure", "report.json"),
                "a:unrelated": task("unrelated", "elsewhere"),
              },
            },
          },
          options: { config: "c.ts" },
        }).outputs,
      ).toStrictEqual(["dist/a", "generated"]);
    });

    it("names the project and its root", () => {
      expect.hasAssertions();

      expect(
        service.resolveTask({
          context: {
            projectName: "a",
            projectsConfigurations: { projects: { a: { root: "packages/a" } } },
            root: "/w",
          },
          options: { config: "c.ts" },
        }),
      ).toStrictEqual({ id: "a", outputs: [], root: "packages/a" });
    });
  });
});
