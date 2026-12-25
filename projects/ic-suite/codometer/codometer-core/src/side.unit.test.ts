import { createMock } from "@golevelup/ts-vitest";
import { NestFactory } from "@nestjs/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";

import { SideMeasurementModule } from "./modules/changes/modules/side-measurement/side-measurement.module";
import { SideMeasurementService } from "./modules/changes/modules/side-measurement/side-measurement.service";

import type { INestApplicationContext } from "@nestjs/common";

describe("the side script", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("measures what its arguments name, logging to standard error, then closes", async () => {
    expect.hasAssertions();

    const context = createMock<INestApplicationContext>();
    const service = createMock<SideMeasurementService>();
    vi.mocked(context.get).mockReturnValue(service);
    const create = vi
      .spyOn(NestFactory, "createApplicationContext")
      .mockResolvedValue(context);
    const redirect = vi
      .spyOn(LoggerService, "logToStandardError")
      .mockImplementation(() => {});
    const { argv } = process;
    process.argv = ["node", "side.js", "request.json", "output.json"];

    try {
      await import("./side");
    } finally {
      process.argv = argv;
    }

    expect(context.close).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledBefore(create);
    expect(create).toHaveBeenCalledExactlyOnceWith(SideMeasurementModule, {
      logger: ["error", "warn"],
    });
    expect(context.get).toHaveBeenCalledExactlyOnceWith(SideMeasurementService);
    expect(service.measure).toHaveBeenCalledExactlyOnceWith([
      "request.json",
      "output.json",
    ]);
  });
});
