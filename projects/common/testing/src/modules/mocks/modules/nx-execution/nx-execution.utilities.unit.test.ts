import { describe, expect, it } from "vitest";

import {
  createExecutorContext,
  createTaskGraph,
} from "./nx-execution.utilities";

describe("nx execution utilities", () => {
  describe(createExecutorContext, () => {
    it("runs in an empty workspace, naming no project, by default", () => {
      expect(createExecutorContext()).toStrictEqual({
        cwd: "/workspace",
        isVerbose: false,
        nxJsonConfiguration: {},
        projectGraph: { dependencies: {}, nodes: {} },
        projectsConfigurations: { projects: {}, version: 2 },
        root: "/workspace",
      });
    });

    it("runs in the root it is given", () => {
      expect(
        createExecutorContext({ projectName: "alpha", root: "/elsewhere" }),
      ).toMatchObject({
        cwd: "/elsewhere",
        projectName: "alpha",
        root: "/elsewhere",
      });
    });
  });

  describe(createTaskGraph, () => {
    it("holds one task of the target for each project", () => {
      const { tasks } = createTaskGraph("measure", ["alpha", "beta"]);

      expect(Object.keys(tasks)).toStrictEqual([
        "alpha:measure",
        "beta:measure",
      ]);
      expect(tasks["beta:measure"]?.target).toStrictEqual({
        project: "beta",
        target: "measure",
      });
    });
  });
});
