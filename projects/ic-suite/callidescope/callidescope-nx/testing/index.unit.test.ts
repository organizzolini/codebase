import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import callidescopePlugin from "../src/index";

import type { PluginService } from "../src/modules/plugin/plugin.service";
import type { InferredTargets } from "../src/modules/plugin/plugin.types";
import type { CreateNodesContext } from "@nx/devkit";

const pluginService = createMock<PluginService>();

vi.mock("../src/plugin-context.utilities", () => ({
  resolveOptionsService: vi.fn<() => void>(),
  resolvePluginService: async (): Promise<PluginService> =>
    await Promise.resolve(pluginService),
  resolveProjectsService: vi.fn<() => void>(),
}));

/** One project's inferred measure target. */
const TARGETS: InferredTargets = {
  callidescope: {
    cache: true,
    executor: "@callidescope/nx:measure",
    options: {},
  },
};

/** Runs the plugin's `createNodes` callback over the given matched files. */
async function createNodes(
  projectConfigurationFiles: string[],
): Promise<unknown> {
  const [, callback] = callidescopePlugin.createNodes;

  return await callback(
    projectConfigurationFiles,
    {},
    createMock<CreateNodesContext>({ workspaceRoot: "/workspace" }),
  );
}

describe("callidescope plugin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pluginService.inferTargets.mockResolvedValue(new Map());
  });

  it("declares the glob and name Nx registers it under", () => {
    expect.hasAssertions();

    const [glob] = callidescopePlugin.createNodes;

    expect(callidescopePlugin.name).toBe("@callidescope/nx");
    // Nx fixes a glob before it reads any option, so it names no
    // configuration file: that path reaches each target's cache inputs instead.
    expect(glob).toBe("**/{project.json,package.json}");
  });

  it("attaches inferred targets to the project root that owns them", async () => {
    expect.hasAssertions();

    pluginService.inferTargets.mockResolvedValue(
      new Map([["packages/alpha", TARGETS]]),
    );

    await expect(
      createNodes(["packages/alpha/project.json"]),
    ).resolves.toStrictEqual([
      [
        "packages/alpha/project.json",
        { projects: { "packages/alpha": { targets: TARGETS } } },
      ],
    ]);
  });

  it("attaches a project's targets once, whichever manifests it holds", async () => {
    expect.hasAssertions();

    pluginService.inferTargets.mockResolvedValue(
      new Map([["packages/alpha", TARGETS]]),
    );

    await expect(
      createNodes([
        "packages/alpha/package.json",
        "packages/alpha/project.json",
      ]),
    ).resolves.toHaveLength(1);
  });

  it("drops a matched file that inference gave no targets", async () => {
    expect.hasAssertions();

    pluginService.inferTargets.mockResolvedValue(
      new Map([["packages/alpha", TARGETS]]),
    );

    await expect(
      createNodes([
        "packages/alpha/project.json",
        "applications/affirmancy/project.json",
      ]),
    ).resolves.toHaveLength(1);
  });

  it("reads the whole workspace once rather than once per project", async () => {
    expect.hasAssertions();

    await createNodes([
      "packages/alpha/project.json",
      "packages/beta/project.json",
    ]);

    expect(pluginService.inferTargets).toHaveBeenCalledTimes(1);
  });
});
