import { RunService } from "@codependix/core";
import { describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";

import { GateService } from "../gate/gate.service";

import {
  openRunContext,
  resolvePluginService,
} from "./plugin-context.utilities";
import { PluginService } from "./plugin.service";

describe("plugin context", () => {
  it("resolves the service inference reaches for", async () => {
    expect.hasAssertions();

    await expect(resolvePluginService()).resolves.toBeInstanceOf(PluginService);
  });

  it("builds the application context once per process", async () => {
    expect.hasAssertions();

    // The Nx daemon is long-lived, so a context per invocation would make
    // this plugin pay for a NestJS bootstrap on every graph computation.
    await expect(resolvePluginService()).resolves.toBe(
      await resolvePluginService(),
    );
  });

  it("opens a run context with the run from core, apart from the cached one", async () => {
    expect.hasAssertions();

    const cached = await resolvePluginService();
    const context = await openRunContext();

    try {
      expect(context.get(RunService)).toBeInstanceOf(RunService);
      expect(context.get(GateService)).toBeInstanceOf(GateService);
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
