import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { resolvePluginService } from "../../plugin-context.utilities";

import validateExecutor from "./executor";

import type { PluginService } from "../../modules/plugin/plugin.service";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext } from "@nx/devkit";

// The plugin service compiles a whole NestJS graph and reads the workspace;
// what this executor owns is the argument shuffling around it.
vi.mock("../../plugin-context.utilities", () => ({
  resolvePluginService: vi.fn(),
}));

const runValidation = vi.fn<PluginService["runValidation"]>();

/** A context shaped the way Nx builds one, with the given projects. */
function createContext(
  args: {
    projectName?: string;
    projects?: Record<string, { root: string }>;
  } = {},
): ExecutorContext {
  return {
    cwd: "/w",
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: { dependencies: {}, nodes: {} },
    projectsConfigurations: {
      projects: args.projects ?? { widgets: { root: "packages/widgets" } },
      version: 2,
    },
    root: "/w",
    ...(args.projectName === undefined
      ? {}
      : { projectName: args.projectName }),
  };
}

describe(validateExecutor, () => {
  let output: CapturedOutput;

  beforeEach(() => {
    output = captureOutput();
    runValidation.mockResolvedValue({ ok: true, report: "All good." });
    vi.mocked(resolvePluginService).mockResolvedValue(
      createMock<PluginService>({ runValidation }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    runValidation.mockReset();
  });

  it("refuses to run outside a project", async () => {
    await expect(validateExecutor({}, createContext())).rejects.toThrow(
      "must be run against a project",
    );
  });

  it("refuses to run against a project the graph does not hold", async () => {
    await expect(
      validateExecutor({}, createContext({ projectName: "missing" })),
    ).rejects.toThrow("Unknown project: missing.");
  });

  it("validates the project and reports what it found", async () => {
    const result = await validateExecutor(
      {},
      createContext({ projectName: "widgets" }),
    );

    expect(runValidation).toHaveBeenCalledWith(
      expect.objectContaining({
        projectRoot: "packages/widgets",
        workspaceRoot: "/w",
      }),
    );
    expect(output.stdout()).toBe("All good.\n");
    expect(result).toStrictEqual({ success: true });
  });

  it("checks against the configuration of its target alone", async () => {
    const context = {
      ...createContext({ projectName: "widgets" }),
      target: { options: { configurationPath: "a.json" } },
    };

    await validateExecutor({ configurationPath: "a.json" }, context);

    expect(runValidation).toHaveBeenCalledWith(
      expect.objectContaining({ options: { configurationPath: "a.json" } }),
    );
    await expect(
      validateExecutor({ configurationPath: "b.json" }, context),
    ).rejects.toThrow("so b.json was not read. Register @conformetry/nx once");
  });

  it.each([
    ["a.json", undefined],
    ["a.json", ["{projectRoot}/**/*", "{workspaceRoot}/a.json"]],
    ["./a.json", ["{workspaceRoot}/a.json"]],
    // Nx takes no input outside the workspace, so a command hashes that one.
    ["../a.json", ["{projectRoot}/**/*"]],
  ])("checks against %s where the inputs are %j", async (file, inputs) => {
    const options = { configurationPath: file };

    await expect(
      validateExecutor(options, {
        ...createContext({ projectName: "widgets" }),
        target: { options, ...(inputs === undefined ? {} : { inputs }) },
      }),
    ).resolves.toStrictEqual({ success: true });
  });

  it("refuses a configuration a project puts on a target inferred from another", async () => {
    const options = { configurationPath: "b.json" };

    await expect(
      validateExecutor(options, {
        ...createContext({ projectName: "widgets" }),
        target: { inputs: ["{workspaceRoot}/a.json"], options },
      }),
    ).rejects.toThrow("so b.json was not read");
  });

  it("passes a language filter through when the caller set one", async () => {
    await validateExecutor(
      { languages: ["typescript"] },
      createContext({ projectName: "widgets" }),
    );

    expect(runValidation).toHaveBeenCalledWith(
      expect.objectContaining({ languageNames: ["typescript"] }),
    );
  });

  it.each([0.9, ""])(
    "passes the threshold %j through as set",
    async (threshold) => {
      await validateExecutor(
        { threshold },
        createContext({ projectName: "widgets" }),
      );

      expect(runValidation).toHaveBeenCalledWith(
        expect.objectContaining({ threshold }),
      );
    },
  );

  it("fails the task when an instance does not conform", async () => {
    runValidation.mockResolvedValue({ ok: false, report: "1 finding." });

    const result = await validateExecutor(
      {},
      createContext({ projectName: "widgets" }),
    );

    expect(result).toStrictEqual({ success: false });
  });
});
