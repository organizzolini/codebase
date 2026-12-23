import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { Test } from "@nestjs/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GeneratorService } from "../src/modules/generator/generator.service";
import { OptionsService } from "../src/modules/options/options.service";
import { ProjectsService } from "../src/modules/plugin/modules/projects/projects.service";
import { PLUGIN_CONTEXT_GLOBAL_KEY } from "../src/modules/plugin/plugin.constants";
import { PluginService } from "../src/modules/plugin/plugin.service";
import {
  resolveGeneratorService,
  resolveOptionsService,
  resolvePluginService,
  resolveProjectsService,
} from "../src/plugin-context.utilities";

import type * as nestCore from "@nestjs/core";

// Compiling the real graph is the integration test's job; what these
// functions own is bootstrapping once and handing back the right service.
vi.mock("@nestjs/core", async (importOriginal) => {
  const actual = await importOriginal<typeof nestCore>();

  return {
    ...actual,
    NestFactory: { createApplicationContext: vi.fn() },
  };
});

const GENERATOR_SERVICE = createMock<GeneratorService>();
const OPTIONS_SERVICE = createMock<OptionsService>();
const PLUGIN_SERVICE = createMock<PluginService>();
const PROJECTS_SERVICE = createMock<ProjectsService>();

const createApplicationContext = vi.mocked(
  NestFactory.createApplicationContext,
);

describe("plugin context", () => {
  beforeEach(async () => {
    const globalScope: Record<string, unknown> = globalThis;

    // The context is cached for the life of the process, so each test starts
    // by forgetting the one its predecessor built. `??=` in the source treats
    // undefined as absent, so clearing it is enough.
    globalScope[PLUGIN_CONTEXT_GLOBAL_KEY] = undefined;
    createApplicationContext.mockReset();
    createApplicationContext.mockResolvedValue(
      await Test.createTestingModule({
        providers: [
          { provide: GeneratorService, useValue: GENERATOR_SERVICE },
          { provide: OptionsService, useValue: OPTIONS_SERVICE },
          { provide: PluginService, useValue: PLUGIN_SERVICE },
          { provide: ProjectsService, useValue: PROJECTS_SERVICE },
        ],
      }).compile(),
    );
  });

  it("resolves the generator service", async () => {
    await expect(resolveGeneratorService()).resolves.toBe(GENERATOR_SERVICE);
  });

  it("resolves the plugin service", async () => {
    await expect(resolvePluginService()).resolves.toBe(PLUGIN_SERVICE);
  });

  it("resolves the options service", async () => {
    await expect(resolveOptionsService()).resolves.toBe(OPTIONS_SERVICE);
  });

  it("resolves the projects service", async () => {
    await expect(resolveProjectsService()).resolves.toBe(PROJECTS_SERVICE);
  });

  it("builds one context however many services are asked for", async () => {
    await resolvePluginService();
    await resolveGeneratorService();

    expect(createApplicationContext).toHaveBeenCalledTimes(1);
  });

  it("shares one bootstrap between concurrent callers", async () => {
    await Promise.all([resolvePluginService(), resolveGeneratorService()]);

    expect(createApplicationContext).toHaveBeenCalledTimes(1);
  });

  it("keeps the daemon quiet and lets differences surface", async () => {
    await resolvePluginService();

    expect(createApplicationContext).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ abortOnError: false, logger: false }),
    );
  });

  it("returns the service the token names", async () => {
    await expect(resolvePluginService()).resolves.not.toBe(GENERATOR_SERVICE);
    expect(PluginService).toBeDefined();
  });
});
