import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../options/options.service";
import { PublishService } from "../plugin/modules/publish/publish.service";
import { PluginService } from "../plugin/plugin.service";
import { ScopeService } from "../scope/scope.service";

import { MeasureTaskService } from "./measure-task.service";

import type { DeepMocked } from "@golevelup/ts-vitest";
import type { ExecutorContext } from "@nx/devkit";

const CONFIGURATION = "configuration/callidescope.config.ts";

const context = createMock<ExecutorContext>({ root: "/workspace" });

describe(MeasureTaskService, () => {
  let publishService: DeepMocked<PublishService>;
  let scopeService: DeepMocked<ScopeService>;
  let service: MeasureTaskService;

  beforeEach(async () => {
    publishService = createMock<PublishService>();
    publishService.publish.mockResolvedValue({ ok: true, report: "# Report" });
    scopeService = createMock<ScopeService>();
    ({ instance: service } = await buildTestingModule(MeasureTaskService, {
      providers: [
        {
          provide: OptionsService,
          useValue: createMock<OptionsService>({
            readConfiguration: () => CONFIGURATION,
            readStringList: (value: unknown): string[] =>
              value === undefined ? [] : ["named"],
          }),
        },
        { provide: PluginService, useValue: createMock<PluginService>() },
        { provide: PublishService, useValue: publishService },
        { provide: ScopeService, useValue: scopeService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasureTaskService, {
      mocks: [OptionsService, PluginService, PublishService, ScopeService],
    });

    expect(instance).toBeInstanceOf(MeasureTaskService);
  });

  it("names no project only when neither projects nor tags are given", () => {
    const options = { configuration: CONFIGURATION };

    expect(service.namesNoProject(options)).toBe(true);
    expect(service.namesNoProject({ ...options, projects: ["a"] })).toBe(false);
    expect(service.namesNoProject({ ...options, tags: ["t"] })).toBe(false);
  });

  it("publishes the whole workspace without reading a scope", async () => {
    await service.publishReports({
      context,
      options: { configuration: CONFIGURATION, workspace: true, write: true },
    });

    expect(publishService.publish).toHaveBeenCalledWith({
      configurationPath: CONFIGURATION,
      scope: undefined,
      workspaceRoot: "/workspace",
    });
    expect(scopeService.resolveScope).not.toHaveBeenCalled();
  });

  it("publishes nothing for a selection holding no directory", async () => {
    scopeService.resolveScope.mockResolvedValue({
      directories: [],
      knownNames: [],
      knownTags: [],
      projectNames: [],
      selectedDirectories: [],
      unknownNames: [],
      unmatchedTags: [],
    });

    await expect(
      service.publishReports({
        context,
        options: { configuration: CONFIGURATION, write: true },
      }),
    ).resolves.toStrictEqual({ ok: true, report: "" });
    expect(publishService.publish).not.toHaveBeenCalled();
  });
});
