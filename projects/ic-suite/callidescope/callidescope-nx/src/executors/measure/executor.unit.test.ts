import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { OptionsService } from "../../modules/options/options.service";
import {
  EMPTY_SCOPE_REPORT,
  NOT_COVERED_REPORT,
} from "../../modules/plugin/plugin.constants";
import { ScopeService } from "../../modules/scope/scope.service";

import measureExecutor from "./executor";

import type { PublishService } from "../../modules/plugin/modules/publish/publish.service";
import type { PluginService } from "../../modules/plugin/plugin.service";
import type { ResolvedTraceScope } from "../../modules/plugin/plugin.types";
import type { ConfigurationService } from "@callidescope/input";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext } from "@nx/devkit";

/** The workspace configuration every run must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

const pluginService = createMock<PluginService>();
const publishService = createMock<PublishService>();

const optionsService = new OptionsService(
  createMock<ConfigurationService>({
    requireConfigurationPath: (path: string | undefined): string => path ?? "",
  }),
);

vi.mock("../../plugin-context.utilities", () => ({
  resolveOptionsService: async (): Promise<OptionsService> =>
    await Promise.resolve(optionsService),
  resolvePluginService: async (): Promise<PluginService> =>
    await Promise.resolve(pluginService),
  resolvePublishService: async (): Promise<PublishService> =>
    await Promise.resolve(publishService),
  resolveScopeService: async (): Promise<ScopeService> =>
    await Promise.resolve(new ScopeService(optionsService, pluginService)),
}));

/**
 * An executor context for a run against one project or none. Built literally, since
 * `createMock` would fabricate the `projectName` Nx omits.
 */
function buildContext(projectName?: string): ExecutorContext {
  return {
    cwd: "/workspace",
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: { dependencies: {}, nodes: {} },
    projectsConfigurations: { projects: {}, version: 2 },
    root: "/workspace",
    ...(projectName === undefined ? {} : { projectName }),
  };
}

/** A resolved scope with nothing refused, overridable per test. */
function buildScope(
  overrides: Partial<ResolvedTraceScope> = {},
): ResolvedTraceScope {
  return {
    directories: ["packages/alpha"],
    knownNames: ["alpha"],
    knownTags: ["type:package"],
    projectNames: ["alpha"],
    selectedDirectories: ["packages/alpha"],
    unknownNames: [],
    unmatchedTags: [],
    ...overrides,
  };
}

describe(measureExecutor, () => {
  let output: CapturedOutput;

  beforeEach(() => {
    vi.clearAllMocks();
    pluginService.resolveTraceScope.mockResolvedValue(buildScope());
    pluginService.describeRefusedScope.mockReturnValue("Unknown Nx projects.");
    pluginService.runCheck.mockResolvedValue({
      ok: true,
      report: "## Call stacks over the depth limit (0)",
    });
    output = captureOutput();
  });

  it("gates the project the target belongs to when nothing else is named", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(
        { configuration: CONFIGURATION_PATH },
        buildContext("alpha"),
      ),
    ).resolves.toStrictEqual({ success: true });
    expect(pluginService.resolveTraceScope).toHaveBeenCalledWith({
      projectNames: ["alpha"],
      tags: [],
      withDependencies: true,
    });
  });

  it("fails the task when something broke a limit", async () => {
    expect.hasAssertions();

    pluginService.runCheck.mockResolvedValue({
      ok: false,
      report: "## Call stacks over the depth limit (1)",
    });

    await expect(
      measureExecutor(
        { configuration: CONFIGURATION_PATH },
        buildContext("alpha"),
      ),
    ).resolves.toStrictEqual({ success: false });
    // The findings still reach stdout: a failing gate is exactly when the
    // reader needs to see what tripped it.
    expect(output.stdout()).toBe("## Call stacks over the depth limit (1)\n");
  });

  it("prints the findings of a gate that passed", async () => {
    expect.hasAssertions();

    await measureExecutor(
      { configuration: CONFIGURATION_PATH },
      buildContext("alpha"),
    );

    expect(output.stdout()).toBe("## Call stacks over the depth limit (0)\n");
  });

  it("prefers a named selection over the target's own project", async () => {
    expect.hasAssertions();

    await measureExecutor(
      {
        configuration: CONFIGURATION_PATH,
        projects: ["beta"],
        tags: ["type:package"],
      },
      buildContext("alpha"),
    );

    expect(pluginService.resolveTraceScope).toHaveBeenCalledWith({
      projectNames: ["beta"],
      tags: ["type:package"],
      withDependencies: true,
    });
  });

  it("passes a configuration path straight through to the gate", async () => {
    expect.hasAssertions();

    await measureExecutor(
      { configuration: "elsewhere.ts" },
      buildContext("alpha"),
    );

    expect(pluginService.runCheck).toHaveBeenCalledWith(
      expect.objectContaining({ configurationPath: "elsewhere.ts" }),
    );
  });

  it("passes withDependencies false straight through", async () => {
    expect.hasAssertions();

    await measureExecutor(
      { configuration: CONFIGURATION_PATH, withDependencies: false },
      buildContext("alpha"),
    );

    expect(pluginService.resolveTraceScope).toHaveBeenCalledWith(
      expect.objectContaining({ withDependencies: false }),
    );
  });

  it("fails the task when a named project does not exist", async () => {
    expect.hasAssertions();

    pluginService.resolveTraceScope.mockResolvedValue(
      buildScope({ unknownNames: ["absent"] }),
    );

    // Narrowing the run instead would pass while gating less than asked.
    await expect(
      measureExecutor(
        { configuration: CONFIGURATION_PATH, projects: ["absent"] },
        buildContext("alpha"),
      ),
    ).rejects.toThrow("Unknown Nx projects.");
    expect(pluginService.runCheck).not.toHaveBeenCalled();
  });

  it("refuses a run with no project and no selection", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor({ configuration: CONFIGURATION_PATH }, buildContext()),
    ).rejects.toThrow("must be run against a project");
  });

  it("fails without tracing when the selection resolved to nothing", async () => {
    expect.hasAssertions();

    pluginService.resolveTraceScope.mockResolvedValue(
      buildScope({ directories: [], projectNames: [] }),
    );

    // A gate with nothing to trace has no verdict to record, so it must not
    // record a passing one — and it says so, rather than failing mutely.
    await expect(
      measureExecutor(
        { configuration: CONFIGURATION_PATH },
        buildContext("alpha"),
      ),
    ).resolves.toStrictEqual({ success: false });
    expect(pluginService.runCheck).not.toHaveBeenCalled();
    expect(output.stdout()).toBe(`${EMPTY_SCOPE_REPORT}\n`);
  });

  it("forwards the resolved scope to the gate unchanged", async () => {
    expect.hasAssertions();

    await measureExecutor(
      { configuration: CONFIGURATION_PATH },
      buildContext("alpha"),
    );

    // Pinned exactly rather than partially: the scope-to-gate mapping is the
    // whole of what this executor does with what it resolved.
    expect(pluginService.runCheck).toHaveBeenCalledWith({
      configurationPath: CONFIGURATION_PATH,
      directories: ["packages/alpha"],
      judgedProjectNames: ["packages/alpha"],
      workspaceRoot: "/workspace",
    });
  });

  describe("write", () => {
    const WORKSPACE = {
      configuration: CONFIGURATION_PATH,
      workspace: true,
      write: true,
    };

    beforeEach(() => {
      publishService.publish.mockResolvedValue({
        ok: true,
        report: "# Report",
      });
    });

    it("writes one project's reports, reading its dependencies", async () => {
      await expect(
        measureExecutor(
          { configuration: CONFIGURATION_PATH, write: true },
          buildContext("alpha"),
        ),
      ).resolves.toStrictEqual({ success: true });
      expect(publishService.publish).toHaveBeenCalledWith({
        configurationPath: CONFIGURATION_PATH,
        scope: {
          directories: ["packages/alpha"],
          judgedProjectNames: ["packages/alpha"],
        },
        workspaceRoot: "/workspace",
      });
      expect(output.stdout()).toBe("# Report\n");
      expect(pluginService.runCheck).not.toHaveBeenCalled();
    });

    it("writes the whole workspace for the project standing for it", async () => {
      await measureExecutor(WORKSPACE, buildContext("configuration"));

      expect(publishService.publish).toHaveBeenCalledWith({
        configurationPath: CONFIGURATION_PATH,
        scope: undefined,
        workspaceRoot: "/workspace",
      });
      expect(pluginService.resolveTraceScope).not.toHaveBeenCalled();
    });

    it("writes only the projects named, even from the workspace's", async () => {
      await measureExecutor(
        { ...WORKSPACE, projects: ["alpha"] },
        buildContext("configuration"),
      );

      expect(publishService.publish.mock.calls[0]?.[0].scope).toBeDefined();
    });

    it("writes nothing for a selection holding no directory", async () => {
      pluginService.resolveTraceScope.mockResolvedValue(
        buildScope({ directories: [] }),
      );

      await expect(
        measureExecutor(
          { configuration: CONFIGURATION_PATH, write: true },
          buildContext("alpha"),
        ),
      ).resolves.toStrictEqual({ success: true });
      expect(publishService.publish).not.toHaveBeenCalled();
    });
  });

  it("passes the check of an excluded project without reading it", async () => {
    await expect(
      measureExecutor(
        { configuration: CONFIGURATION_PATH, covered: false },
        buildContext("configuration"),
      ),
    ).resolves.toStrictEqual({ success: true });
    expect(output.stdout()).toBe(`${NOT_COVERED_REPORT}\n`);
    expect(pluginService.runCheck).not.toHaveBeenCalled();
  });
});
