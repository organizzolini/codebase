import { RunService } from "@codependix/core";
import { NestFactory } from "@nestjs/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GateService } from "../gate/gate.service";

import {
  openRunContext,
  resolvePluginService,
} from "./plugin-context.utilities";
import { PluginService } from "./plugin.service";

/** The hooks the mocked transpiler registers, and the call that undoes them. */
const transpiler = vi.hoisted(() => ({
  register: vi.fn<() => () => void>(),
  unregister: vi.fn<() => void>(),
}));

vi.mock("../gate/gate-transpiler.utilities", () => ({
  registerTranspiler: transpiler.register,
}));

describe("plugin context", () => {
  beforeEach(() => {
    transpiler.register.mockReset();
    transpiler.unregister.mockReset();
    transpiler.register.mockReturnValue(transpiler.unregister);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves the service inference reaches for", async () => {
    expect.hasAssertions();

    await expect(resolvePluginService()).resolves.toBeInstanceOf(PluginService);
  });

  it("builds the application context once per process, without any hook", async () => {
    expect.hasAssertions();

    // The Nx daemon is long-lived, so a context per invocation would make
    // this plugin pay for a NestJS bootstrap on every graph computation.
    await expect(resolvePluginService()).resolves.toBe(
      await resolvePluginService(),
    );
    expect(transpiler.register).not.toHaveBeenCalled();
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

  it("keeps the transpiler hooks registered until the run context closes", async () => {
    expect.hasAssertions();

    const context = await openRunContext();

    expect(transpiler.register).toHaveBeenCalledExactlyOnceWith();
    expect(transpiler.unregister).not.toHaveBeenCalled();

    await context.close();

    expect(transpiler.unregister).toHaveBeenCalledExactlyOnceWith();
  });

  it("releases each overlapping run context's hold on the hooks once", async () => {
    expect.hasAssertions();

    const first = await openRunContext();
    const second = await openRunContext();

    expect(transpiler.register).toHaveBeenCalledTimes(2);

    await first.close();
    await second.close();

    expect(transpiler.unregister).toHaveBeenCalledTimes(2);
  });

  it("unregisters the transpiler hooks when the run context cannot boot", async () => {
    expect.hasAssertions();

    vi.spyOn(NestFactory, "createApplicationContext").mockRejectedValueOnce(
      new Error("cannot boot"),
    );

    await expect(openRunContext()).rejects.toThrow("cannot boot");
    expect(transpiler.unregister).toHaveBeenCalledExactlyOnceWith();
  });
});
