import { describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";

import { AddressService } from "./modules/address/address.service";
import { CompareTaskService } from "./modules/compare-task/compare-task.service";
import { MeasureTaskService } from "./modules/measure-task/measure-task.service";
import { PluginService } from "./modules/plugin/plugin.service";
import { ProjectsService } from "./modules/projects/projects.service";
import {
  resolveAddressService,
  resolveCompareTaskService,
  resolveMeasureTaskService,
  resolvePluginService,
  resolveProjectsService,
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
    await expect(resolvePluginService()).resolves.toBeInstanceOf(PluginService);
    await expect(resolveProjectsService()).resolves.toBeInstanceOf(
      ProjectsService,
    );
  });

  it("builds the application context once per process", async () => {
    expect.hasAssertions();

    // The Nx daemon is long-lived, so a context per invocation would make this
    // plugin the slowest thing in the graph.
    await expect(resolvePluginService()).resolves.toBe(
      await resolvePluginService(),
    );
  });

  it("logs to standard error, leaving standard output to the report", async () => {
    const redirect = vi
      .spyOn(LoggerService, "logToStandardError")
      .mockReturnValue(undefined);

    await resolvePluginService();

    expect(redirect).toHaveBeenCalledTimes(1);

    redirect.mockRestore();
  });
});
