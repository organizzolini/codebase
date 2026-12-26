import { readFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationModule } from "@codependix/input";
import { BoundaryReportModule } from "@codependix/output";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { cleanRun, violation } from "../../../testing/run-spies";
import { PluginModule } from "../plugin/plugin.module";

import { GateService } from "./gate.service";

import type { MapRun } from "@codependix/core";

vi.mock("node:fs", () => ({
  readFileSync: vi.fn<() => string>(() => "{}"),
}));

/** The testing module a gate service is built in. */
const MODULE = {
  imports: [BoundaryReportModule, ConfigurationModule, PluginModule],
};

describe(GateService, () => {
  let service: GateService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(GateService, MODULE));
  });

  beforeEach(() => {
    vi.mocked(readFileSync).mockReturnValue(
      JSON.stringify({
        plugins: [
          {
            options: {
              configurationPath: "codependix.config.ts",
              projectConfigurationPath: "codependix.config.ts",
              projectTsconfigPath: "tsconfig.json",
            },
            plugin: "@codependix/nx",
          },
        ],
      }),
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GateService, MODULE);

    expect(instance).toBeInstanceOf(GateService);
  });

  describe("buildRunOptions", () => {
    const base = {
      configurationPath: "configuration/codependix.config.ts",
      dependencies: true,
      projects: ["alpha"],
      tags: [],
      workspaceRoot: "/workspace",
      write: false,
    };

    it("writes in place of checking the boundaries for a `write`", () => {
      expect.hasAssertions();

      const options = service.buildRunOptions({ ...base, write: true });

      expect(options.write).toBe(true);
      expect(options.check).toBeUndefined();
    });

    it("checks the boundaries of the named projects, with the configuration resolved from the workspace root", () => {
      expect.hasAssertions();

      expect(service.buildRunOptions(base)).toStrictEqual({
        check: "boundaries",
        config: path.resolve(
          "/workspace",
          "configuration/codependix.config.ts",
        ),
        dependencies: true,
        directory: "/workspace",
        projects: "alpha",
        tags: undefined,
      });
    });

    it("joins several projects and tags with commas", () => {
      expect.hasAssertions();

      expect(
        service.buildRunOptions({
          ...base,
          projects: ["alpha", "beta"],
          tags: ["type:package", "scope:data"],
        }),
      ).toMatchObject({
        projects: "alpha,beta",
        tags: "type:package,scope:data",
      });
    });

    it("selects by tags alone when no project is named", () => {
      expect.hasAssertions();

      expect(
        service.buildRunOptions({ ...base, projects: [], tags: ["a"] }),
      ).toMatchObject({ projects: undefined, tags: "a" });
    });

    it("narrows the build to the named set under dependencies false", () => {
      expect.hasAssertions();

      expect(
        service.buildRunOptions({ ...base, dependencies: false }),
      ).toMatchObject({ dependencies: false });
    });
  });

  describe("describeFindings", () => {
    it("passes a pass that found nothing, with nothing to print", () => {
      expect.hasAssertions();

      expect(
        service.describeFindings({
          judgedProjects: ["alpha"],
          outcome: { failures: [], violations: [] },
        }),
      ).toStrictEqual({ success: true, terminalOutput: "" });
    });

    it("fails a pass whose violation is charged to a judged project, naming its rule", () => {
      expect.hasAssertions();

      const verdict = service.describeFindings({
        judgedProjects: ["alpha"],
        outcome: { failures: [], violations: [violation(["alpha"])] },
      });

      expect(verdict.success).toBe(false);
      expect(verdict.terminalOutput).toContain("a-is-a-leaf");
    });

    it("passes a pass whose only findings are notes in a dependency, printing them", () => {
      expect.hasAssertions();

      const verdict = service.describeFindings({
        judgedProjects: ["alpha"],
        outcome: {
          failures: [],
          violations: [violation(["beta"], "note")],
        },
      });

      expect(verdict.success).toBe(true);
      expect(verdict.terminalOutput).toContain("in dependency beta");
    });

    it("fails a pass whose container failed for a judged project", () => {
      expect.hasAssertions();

      const verdict = service.describeFindings({
        judgedProjects: ["alpha"],
        outcome: {
          failures: [
            {
              error: "cannot boot",
              level: "nestjsModules",
              projects: ["alpha"],
              verdict: "fail",
            },
          ],
          violations: [],
        },
      });

      expect(verdict.success).toBe(false);
      expect(verdict.terminalOutput).toContain("cannot boot");
    });

    it("passes a pass whose container failed only in a dependency, printing it", () => {
      expect.hasAssertions();

      const verdict = service.describeFindings({
        judgedProjects: ["alpha"],
        outcome: {
          failures: [
            {
              error: "cannot boot",
              level: "nestjsModules",
              projects: ["beta"],
              verdict: "note",
            },
          ],
          violations: [],
        },
      });

      expect(verdict.success).toBe(true);
      expect(verdict.terminalOutput).toContain("cannot boot");
    });
  });

  describe("judgeRun of a write", () => {
    /** A run that wrote its exports, failing for `failures`. */
    const written = (
      failures: { error: string; projectName: string }[],
    ): MapRun => ({
      ...cleanRun(["alpha"]),
      boundaryOutcome: undefined,
      exportRun: { combinedGraphs: {}, outcome: { failures, results: [] } },
    });

    it("passes when every export was written", () => {
      expect.hasAssertions();
      expect(service.judgeRun(written([]), { write: true })).toStrictEqual({
        success: true,
        terminalOutput: "",
      });
    });

    it("fails, naming the project, when an export could not be written", () => {
      expect.hasAssertions();
      expect(
        service.judgeRun(
          written([{ error: "no anchor", projectName: "alpha" }]),
          { write: true },
        ),
      ).toStrictEqual({ success: false, terminalOutput: "alpha: no anchor" });
    });

    it.each([
      [
        "stopped",
        { ...cleanRun([]), failure: { error: new Error("broke") } },
        "Failed running codependix: broke",
      ],
      [
        "made no export pass",
        cleanRun([]),
        "The codependix run made no export pass.",
      ],
    ])("fails a write that %s", (_description, run, terminalOutput) => {
      expect.hasAssertions();
      expect(service.judgeRun(run, { write: true })).toStrictEqual({
        success: false,
        terminalOutput,
      });
    });
  });

  describe("judgeRun", () => {
    it("fails a run the command line was refused, saying why", () => {
      expect.hasAssertions();

      expect(
        service.judgeRun({
          ...cleanRun(["alpha"]),
          rejection: { kind: "command-line", reasons: ["no way"] },
        }),
      ).toStrictEqual({
        success: false,
        terminalOutput: "Rejected the command line: no way",
      });
    });

    it("fails a run whose configuration was refused, saying why", () => {
      expect.hasAssertions();

      expect(
        service.judgeRun({
          ...cleanRun(["alpha"]),
          rejection: {
            kind: "configuration",
            reasons: ["Configuration file not found: a.ts"],
          },
        }),
      ).toStrictEqual({
        success: false,
        terminalOutput:
          "Failed running codependix: Configuration file not found: a.ts",
      });
    });

    it("fails a run that stopped part-way, with the error's message", () => {
      expect.hasAssertions();

      expect(
        service.judgeRun({
          ...cleanRun(["alpha"]),
          failure: { error: new Error("it broke") },
        }),
      ).toStrictEqual({
        success: false,
        terminalOutput: "Failed running codependix: it broke",
      });
    });

    it("fails a run that stopped on something other than an error, even a thrown undefined", () => {
      expect.hasAssertions();

      expect(
        service.judgeRun({
          ...cleanRun(["alpha"]),
          failure: { error: undefined },
        }),
      ).toStrictEqual({
        success: false,
        terminalOutput: "Failed running codependix: undefined",
      });
    });

    it("fails a run that made no boundary pass", () => {
      expect.hasAssertions();

      const run: MapRun = {
        ...cleanRun(["alpha"]),
        boundaryOutcome: undefined,
      };

      expect(service.judgeRun(run)).toStrictEqual({
        success: false,
        terminalOutput: "The codependix run made no boundary pass.",
      });
    });

    it("judges the findings against the projects the run selected", () => {
      expect.hasAssertions();

      const run: MapRun = {
        ...cleanRun(["alpha"]),
        boundaryOutcome: { failures: [], violations: [violation(["alpha"])] },
      };

      expect(service.judgeRun(run).success).toBe(false);
      expect(service.judgeRun(cleanRun(["alpha"])).success).toBe(true);
    });

    it("says which selection entries matched no project", () => {
      expect.hasAssertions();

      expect(
        service.judgeRun({
          ...cleanRun(["alpha"]),
          unmatched: { projects: ["ghost"], tags: ["type:none"] },
        }),
      ).toStrictEqual({
        success: true,
        terminalOutput:
          "Ignored selection entries that matched no project: ghost, type:none",
      });
    });
  });

  describe("judgesOwnProject", () => {
    it.each([
      [{ projects: ["alpha"], tags: [] }, true],
      [{ projects: ["alpha", "beta"], tags: [] }, false],
      [{ projects: ["beta"], tags: [] }, false],
      [{ projects: ["alpha"], tags: ["type:package"] }, false],
    ])("reads %j as judging its own project: %j", (selection, expected) => {
      expect.hasAssertions();

      expect(
        service.judgesOwnProject({ projectName: "alpha", selection }),
      ).toBe(expected);
    });
  });

  describe("resolveConfigurationPath", () => {
    it("uses a path the target was given without reading nx.json", () => {
      expect.hasAssertions();

      expect(
        service.resolveConfigurationPath({
          configuration: "elsewhere.ts",
          workspaceRoot: "/workspace",
        }),
      ).toBe("elsewhere.ts");
      expect(readFileSync).not.toHaveBeenCalled();
    });

    it.each(["", "   "])(
      "refuses a blank configuration option %j, naming the executor option",
      (configuration) => {
        expect.hasAssertions();

        expect(() =>
          service.resolveConfigurationPath({
            configuration,
            workspaceRoot: "/workspace",
          }),
        ).toThrow("`configuration` executor option");
        expect(readFileSync).not.toHaveBeenCalled();
      },
    );

    it("re-reads the path this plugin was registered with from nx.json", () => {
      expect.hasAssertions();

      vi.mocked(readFileSync).mockReturnValue(
        JSON.stringify({
          plugins: [
            {
              options: {
                configurationPath: "registered.config.ts",
                projectConfigurationPath: "codependix.config.ts",
                projectTsconfigPath: "tsconfig.json",
              },
              plugin: "@codependix/nx",
            },
          ],
        }),
      );

      expect(
        service.resolveConfigurationPath({ workspaceRoot: "/workspace" }),
      ).toBe("registered.config.ts");
      expect(readFileSync).toHaveBeenCalledWith("/workspace/nx.json", "utf8");
    });

    it("refuses a gate given no path when nx.json cannot be read", () => {
      expect.hasAssertions();

      vi.mocked(readFileSync).mockImplementation(() => {
        throw new Error("ENOENT");
      });

      expect(() =>
        service.resolveConfigurationPath({ workspaceRoot: "/workspace" }),
      ).toThrow("`configurationPath` option on the @codependix/nx plugin");
    });

    it("refuses a gate given no path when the registration names none", () => {
      expect.hasAssertions();

      vi.mocked(readFileSync).mockReturnValue(
        JSON.stringify({ plugins: [{ plugin: "@codependix/nx" }] }),
      );

      expect(() =>
        service.resolveConfigurationPath({ workspaceRoot: "/workspace" }),
      ).toThrow("`configurationPath` option on the @codependix/nx plugin");
    });
  });

  describe("resolveSelection", () => {
    it("selects the project the target belongs to when nothing is named", () => {
      expect.hasAssertions();

      expect(
        service.resolveSelection({ options: {}, projectName: "alpha" }),
      ).toStrictEqual({ projects: ["alpha"], tags: [] });
    });

    it("prefers a named selection over the target's own project", () => {
      expect.hasAssertions();

      expect(
        service.resolveSelection({
          options: { projects: ["beta"], tags: ["type:package"] },
          projectName: "alpha",
        }),
      ).toStrictEqual({ projects: ["beta"], tags: ["type:package"] });
    });

    it("splits, trims, and drops blanks from a comma-separated selection", () => {
      expect.hasAssertions();

      expect(
        service.resolveSelection({
          options: { projects: ["a, b,", " c "], tags: ["type:package,"] },
          projectName: "alpha",
        }),
      ).toStrictEqual({ projects: ["a", "b", "c"], tags: ["type:package"] });
    });

    it("treats a selection of blanks as no selection at all", () => {
      expect.hasAssertions();

      expect(
        service.resolveSelection({
          options: { projects: [" ,"], tags: [] },
          projectName: "alpha",
        }),
      ).toStrictEqual({ projects: ["alpha"], tags: [] });
    });

    it("refuses a run with no project and no selection", () => {
      expect.hasAssertions();

      expect(() =>
        service.resolveSelection({ options: {}, projectName: undefined }),
      ).toThrow("must be run against a project");
    });
  });

  describe("prepareRun", () => {
    it("prepares the run of the target's own project, over the registered configuration", () => {
      expect.hasAssertions();

      expect(
        service.prepareRun({
          cached: false,
          options: {},
          projectName: "alpha",
          workspaceRoot: "/workspace",
        }),
      ).toStrictEqual({
        check: "boundaries",
        config: path.resolve("/workspace", "codependix.config.ts"),
        dependencies: true,
        directory: "/workspace",
        projects: "alpha",
        tags: undefined,
      });
    });

    it("builds over the judged project alone when dependencies is false", () => {
      expect.hasAssertions();

      expect(
        service.prepareRun({
          cached: false,
          options: { configuration: "other.ts", dependencies: false },
          projectName: "alpha",
          workspaceRoot: "/workspace",
        }),
      ).toMatchObject({
        config: path.resolve("/workspace", "other.ts"),
        dependencies: false,
      });
    });

    it("refuses a cached target that judges another project", () => {
      expect.hasAssertions();

      expect(() =>
        service.prepareRun({
          cached: true,
          options: { projects: ["beta"] },
          projectName: "alpha",
          workspaceRoot: "/workspace",
        }),
      ).toThrow("must set `cache: false`");
    });

    it("refuses a cached target that selects projects by tag", () => {
      expect.hasAssertions();

      expect(() =>
        service.prepareRun({
          cached: true,
          options: { tags: ["type:package"] },
          projectName: "alpha",
          workspaceRoot: "/workspace",
        }),
      ).toThrow("must set `cache: false`");
    });

    it("prepares a cached target that names only its own project", () => {
      expect.hasAssertions();

      expect(
        service.prepareRun({
          cached: true,
          options: { projects: ["alpha"] },
          projectName: "alpha",
          workspaceRoot: "/workspace",
        }),
      ).toMatchObject({ projects: "alpha" });
    });

    it("prepares an uncached target that judges another project", () => {
      expect.hasAssertions();

      expect(
        service.prepareRun({
          cached: false,
          options: { projects: ["beta"] },
          projectName: "alpha",
          workspaceRoot: "/workspace",
        }),
      ).toMatchObject({ projects: "beta" });
    });
  });

  describe("a workspace write", () => {
    it("covers every project, naming none", () => {
      expect.hasAssertions();

      const options = service.prepareRun({
        cached: false,
        options: { workspace: true, write: true },
        projectName: "configuration",
        workspaceRoot: "/workspace",
      });

      expect(options).toMatchObject({
        projects: undefined,
        tags: undefined,
        write: true,
      });
    });

    it("leaves the workspace project's own check to that project", () => {
      expect.hasAssertions();
      expect(
        service.prepareRun({
          cached: false,
          options: { workspace: true },
          projectName: "configuration",
          workspaceRoot: "/workspace",
        }),
      ).toMatchObject({ check: "boundaries", projects: "configuration" });
    });

    it("narrows to the projects the run names", () => {
      expect.hasAssertions();
      expect(
        service.prepareRun({
          cached: false,
          options: { projects: ["beta"], workspace: true, write: true },
          projectName: "configuration",
          workspaceRoot: "/workspace",
        }),
      ).toMatchObject({ projects: "beta", write: true });
    });
  });
});
