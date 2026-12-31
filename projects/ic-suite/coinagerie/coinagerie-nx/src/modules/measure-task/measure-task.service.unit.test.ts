import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureTaskService } from "./measure-task.service";

describe(MeasureTaskService, () => {
  let service: MeasureTaskService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MeasureTaskService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasureTaskService);

    expect(instance).toBeInstanceOf(MeasureTaskService);
  });

  describe("groupTasks", () => {
    it("puts tasks sharing a path and mode together, and fails an unknown project alone", () => {
      expect.hasAssertions();

      const options = { projectConfigurationPath: "c.ts" };

      expect(
        service.groupTasks(
          {
            tasks: {
              a: { target: { project: "a" } },
              b: { target: { project: "b" } },
              c: { target: { project: "c" } },
              ghost: { target: { project: "ghost" } },
            },
          },
          { c: { ...options, write: true } },
          options,
          {
            projectGraph: {
              nodes: {
                a: { data: { root: "packages/a" } },
                b: { data: { root: "packages/b" } },
                c: { data: { root: "packages/c" } },
              },
            },
            root: "/w",
          },
        ),
      ).toStrictEqual({
        failures: {
          ghost: { success: false, terminalOutput: "Unknown project: ghost." },
        },
        groups: [
          {
            mode: "check",
            projectConfigurationPath: "c.ts",
            tasks: [
              { directory: "packages/a", id: "a" },
              { directory: "packages/b", id: "b" },
            ],
          },
          {
            mode: "write",
            projectConfigurationPath: "c.ts",
            tasks: [{ directory: "packages/c", id: "c" }],
          },
        ],
      });
    });
  });

  describe("resolveTask", () => {
    it("names the project and its directory", () => {
      expect.hasAssertions();

      expect(
        service.resolveTask({
          context: {
            projectName: "a",
            projectsConfigurations: { projects: { a: { root: "packages/a" } } },
            root: "/w",
          },
          options: { projectConfigurationPath: "c.ts" },
        }),
      ).toStrictEqual({ directory: "packages/a", id: "a" });
    });
  });

  describe("settle", () => {
    const tasks = [{ directory: "packages/a", id: "a" }];

    it("never passes a task the run gave no verdict for", () => {
      expect.hasAssertions();

      expect(service.settle({ outcome: [], tasks })).toStrictEqual({
        a: { success: false, terminalOutput: "No verdict for packages/a." },
      });
    });

    it("fails every task of a run that threw", () => {
      expect.hasAssertions();

      expect(
        service.settle({ outcome: new Error("loader crashed"), tasks }),
      ).toStrictEqual({
        a: { success: false, terminalOutput: "loader crashed" },
      });
    });
  });
});
