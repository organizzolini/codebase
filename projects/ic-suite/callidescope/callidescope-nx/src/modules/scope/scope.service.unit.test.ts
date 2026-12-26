import { ConfigurationService } from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../options/options.service";
import { PluginService } from "../plugin/plugin.service";

import { ScopeService } from "./scope.service";

import type { ResolvedTraceScope } from "../plugin/plugin.types";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { ExecutorContext } from "@nx/devkit";

/** An executor context for a run against one project, or against none. */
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

/** A resolved scope with nothing refused. */
const SCOPE: ResolvedTraceScope = {
  directories: ["packages/alpha"],
  knownNames: ["alpha"],
  knownTags: ["type:package"],
  projectNames: ["alpha"],
  selectedDirectories: ["packages/alpha"],
  unknownNames: [],
  unmatchedTags: [],
};

describe(ScopeService, () => {
  let pluginService: DeepMocked<PluginService>;
  let service: ScopeService;

  beforeEach(async () => {
    pluginService = createMock<PluginService>();
    pluginService.resolveTraceScope.mockResolvedValue(SCOPE);
    pluginService.describeRefusedScope.mockReturnValue("Unknown Nx projects.");
    ({ instance: service } = await buildTestingModule(ScopeService, {
      providers: [
        OptionsService,
        {
          provide: ConfigurationService,
          useValue: createMock<ConfigurationService>(),
        },
        { provide: PluginService, useValue: pluginService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScopeService, {
      mocks: [OptionsService, PluginService],
    });

    expect(instance).toBeInstanceOf(ScopeService);
  });

  describe("resolveScope", () => {
    it("covers the target's own project and its dependencies by default", async () => {
      expect.hasAssertions();

      await expect(
        service.resolveScope({
          context: buildContext("alpha"),
          label: "gate",
          options: {},
        }),
      ).resolves.toStrictEqual(SCOPE);
      expect(pluginService.resolveTraceScope).toHaveBeenCalledExactlyOnceWith({
        projectNames: ["alpha"],
        tags: [],
        withDependencies: true,
      });
    });

    it("covers the named selection in place of the target's own project", async () => {
      expect.hasAssertions();

      await service.resolveScope({
        context: buildContext("alpha"),
        label: "gate",
        options: { tags: ["type:package"], withDependencies: false },
      });

      expect(pluginService.resolveTraceScope).toHaveBeenCalledExactlyOnceWith({
        projectNames: [],
        tags: ["type:package"],
        withDependencies: false,
      });
    });

    it("refuses a run with neither, naming the executor", async () => {
      expect.hasAssertions();

      await expect(
        service.resolveScope({
          context: buildContext(),
          label: "gate",
          options: {},
        }),
      ).rejects.toThrow(
        "The callidescope gate executor must be run against a project",
      );
    });

    it.each([{ unknownNames: ["absent"] }, { unmatchedTags: ["type:absent"] }])(
      "refuses a selection the workspace does not have, %o",
      async (refused) => {
        expect.hasAssertions();

        pluginService.resolveTraceScope.mockResolvedValue({
          ...SCOPE,
          ...refused,
        });

        await expect(
          service.resolveScope({
            context: buildContext("alpha"),
            label: "gate",
            options: {},
          }),
        ).rejects.toThrow("Unknown Nx projects.");
      },
    );
  });
});
