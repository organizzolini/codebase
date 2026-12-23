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
    projects?: Record<string, { root: string; tags?: string[] }>;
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
        project: {
          name: "widgets",
          root: "packages/widgets",
          tags: ["name:widgets"],
        },
        workspaceRoot: "/w",
      }),
    );
    expect(output.stdout()).toBe("All good.\n");
    expect(result).toStrictEqual({ success: true });
  });

  it("carries the project's own tags through", async () => {
    await validateExecutor(
      {},
      createContext({
        projectName: "widgets",
        projects: {
          widgets: { root: "packages/widgets", tags: ["type:package"] },
        },
      }),
    );

    expect(runValidation).toHaveBeenCalledWith(
      expect.objectContaining({
        project: {
          name: "widgets",
          root: "packages/widgets",
          tags: ["type:package", "name:widgets"],
        },
      }),
    );
  });

  it("passes the configuration option through when the caller set one", async () => {
    await validateExecutor(
      { configuration: "other/conformetry.config.ts" },
      createContext({ projectName: "widgets" }),
    );

    expect(runValidation).toHaveBeenCalledWith(
      expect.objectContaining({ configuration: "other/conformetry.config.ts" }),
    );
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

  it("passes a run-level threshold through when the caller set one", async () => {
    await validateExecutor(
      { threshold: 0.9 },
      createContext({ projectName: "widgets" }),
    );

    expect(runValidation).toHaveBeenCalledWith(
      expect.objectContaining({ threshold: 0.9 }),
    );
  });

  it("fails the task when an instance does not conform", async () => {
    runValidation.mockResolvedValue({ ok: false, report: "1 finding." });

    const result = await validateExecutor(
      {},
      createContext({ projectName: "widgets" }),
    );

    expect(result).toStrictEqual({ success: false });
  });
});
