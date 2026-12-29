import { RunService } from "@coinagerie/core";
import { describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";

import {
  openRunContext,
  resolvePluginService,
} from "./plugin-context.utilities";
import { PluginService } from "./plugin.service";

describe("plugin context", () => {
  it("resolves the plugin service from the application context", async () => {
    expect.hasAssertions();
    await expect(resolvePluginService()).resolves.toBeInstanceOf(PluginService);
  });

  it("builds one context for every caller in the process", async () => {
    expect.hasAssertions();

    const [first, second] = await Promise.all([
      resolvePluginService(),
      resolvePluginService(),
    ]);

    expect(first).toBe(second);
  });

  it("opens a run context with the run from core, apart from the cached one", async () => {
    expect.hasAssertions();

    const cached = await resolvePluginService();
    const context = await openRunContext();

    try {
      expect(context.get(RunService)).toBeInstanceOf(RunService);
      expect(context.get(PluginService)).not.toBe(cached);
    } finally {
      await context.close();
    }

    await expect(resolvePluginService()).resolves.toBe(cached);
  });

  it("logs to standard error, leaving standard output to the report", async () => {
    const redirect = vi
      .spyOn(LoggerService, "logToStandardError")
      .mockReturnValue(undefined);

    const context = await openRunContext();
    await context.close();

    expect(redirect).toHaveBeenCalledTimes(1);

    redirect.mockRestore();
  });
});
