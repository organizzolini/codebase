import { describe, expect, it } from "vitest";

import { AddressService } from "./modules/address/address.service";
import { CompareTaskService } from "./modules/compare-task/compare-task.service";
import { MeasureTaskService } from "./modules/measure-task/measure-task.service";
import { OptionsService } from "./modules/options/options.service";
import { PluginService } from "./modules/plugin/plugin.service";
import { ProjectsService } from "./modules/projects/projects.service";
import { ScopeService } from "./modules/scope/scope.service";
import {
  resolveAddressService,
  resolveCompareTaskService,
  resolveMeasureTaskService,
  resolveOptionsService,
  resolvePluginService,
  resolveProjectsService,
  resolveScopeService,
} from "./plugin-context.utilities";

describe("plugin context", () => {
  it("resolves every service the plugin entry points reach for", async () => {
    expect.hasAssertions();

    await expect(resolveAddressService()).resolves.toBeInstanceOf(
      AddressService,
    );
    await expect(resolveCompareTaskService()).resolves.toBeInstanceOf(
      CompareTaskService,
    );
    await expect(resolveMeasureTaskService()).resolves.toBeInstanceOf(
      MeasureTaskService,
    );
    await expect(resolveOptionsService()).resolves.toBeInstanceOf(
      OptionsService,
    );
    await expect(resolvePluginService()).resolves.toBeInstanceOf(PluginService);
    await expect(resolveProjectsService()).resolves.toBeInstanceOf(
      ProjectsService,
    );
    await expect(resolveScopeService()).resolves.toBeInstanceOf(ScopeService);
  });

  it("builds the application context once per process", async () => {
    expect.hasAssertions();

    // The Nx daemon is long-lived, so a context per invocation would make this
    // plugin the slowest thing in the graph.
    await expect(resolvePluginService()).resolves.toBe(
      await resolvePluginService(),
    );
  });
});
