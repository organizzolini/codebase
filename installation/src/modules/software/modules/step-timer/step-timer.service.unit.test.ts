import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { StepTimerService } from "./step-timer.service";

import type { MockInstance } from "vitest";

describe(StepTimerService, () => {
  let info: MockInstance<Console["info"]>;
  let service: StepTimerService;

  beforeEach(async () => {
    info = vi.spyOn(console, "info").mockReturnValue(undefined);
    ({ instance: service } = await buildTestingModule(StepTimerService));
    vi.spyOn(performance, "now")
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(4249);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(StepTimerService);

    expect(instance).toBeInstanceOf(StepTimerService);
  });

  it("prints how long a step took once it finishes", async () => {
    await service.time("helm", async () => {
      await Promise.resolve();
      expect(info).not.toHaveBeenCalled();
    });

    expect(info).toHaveBeenCalledExactlyOnceWith("⏱️  helm: 3.2s");
  });

  it("prints how long a failed step took, and lets it fail", async () => {
    await expect(
      service.time("helm", async () => {
        await Promise.reject(new Error("offline"));
      }),
    ).rejects.toThrow("offline");

    expect(info).toHaveBeenCalledExactlyOnceWith("⏱️  helm: 3.2s");
  });
});
