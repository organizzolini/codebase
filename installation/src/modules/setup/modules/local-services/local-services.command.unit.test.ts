import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LocalServicesCommand } from "./local-services.command";
import { LocalServicesService } from "./local-services.service";

describe(LocalServicesCommand, () => {
  let command: LocalServicesCommand;
  let service: LocalServicesService;

  beforeAll(async () => {
    const { module } = await buildTestingModule(LocalServicesCommand, {
      mocks: [LocalServicesService],
    });

    command = await module.resolve(LocalServicesCommand);
    service = await module.resolve(LocalServicesService);
  });

  afterEach(() => {
    process.exitCode = 0;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LocalServicesCommand, {
      mocks: [LocalServicesService],
    });

    expect(instance).toBeInstanceOf(LocalServicesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LocalServicesCommand, {
      mocks: [LocalServicesService],
    });
  });

  it.each([
    ["succeeds when Postgres started", true, 0],
    ["exits non-zero when Postgres was not started", false, 1],
  ])("%s", async (_name, isStarted, exitCode) => {
    expect.hasAssertions();

    vi.mocked(service.startLocalServices).mockResolvedValue(isStarted);

    await command.run();

    expect(service.startLocalServices).toHaveBeenCalledWith();
    expect(process.exitCode ?? 0).toBe(exitCode);
  });
});
