import { Module } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import { LoggerService } from "@codebase/observability";

import { SampleClockModule } from "../../../testing/fixtures/sample-clock.module";
import { SampleClockService } from "../../../testing/fixtures/sample-clock.service";
import { SampleGreeterService } from "../../../testing/fixtures/sample-greeter.service";
import { SampleLifecycleModule } from "../../../testing/fixtures/sample-lifecycle.module";
import { SampleLifecycleService } from "../../../testing/fixtures/sample-lifecycle.service";

import { bootModule, buildTestingModule } from "./testing-module.utilities";

// 🧪 Tests

describe("testing modules", () => {
  describe(bootModule, () => {
    it("boots the module with its real providers", async () => {
      SampleLifecycleService.destroyed = 0;

      const booted = await bootModule(SampleLifecycleModule);

      expect(booted.get(SampleLifecycleModule)).toBeInstanceOf(
        SampleLifecycleModule,
      );
      expect(booted.get(SampleLifecycleService)).toBeInstanceOf(
        SampleLifecycleService,
      );
      expect(SampleLifecycleService.destroyed).toBe(0);
    });

    it("closes the module once its test finished", () => {
      expect(SampleLifecycleService.destroyed).toBe(1);
    });

    it("rejects when a provider's dependency is missing", async () => {
      @Module({ providers: [SampleGreeterService] })
      class BrokenModule {}

      await expect(bootModule(BrokenModule)).rejects.toThrow(
        /SampleClockService/u,
      );
    });
  });

  describe(buildTestingModule, () => {
    it("resolves the class under test with each mock injected in place of the real dependency", async () => {
      const built = await buildTestingModule(SampleGreeterService, {
        mocks: [SampleClockService],
      });
      built.mock(SampleClockService).now.mockReturnValue("dawn");

      expect(built.instance).toBeInstanceOf(SampleGreeterService);
      expect(built.instance.greet("Ovid")).toBe("dawn salve, Ovid");
    });

    it("injects a logger mock by default and hands it back", async () => {
      const built = await buildTestingModule(SampleGreeterService, {
        mocks: [SampleClockService],
      });

      expect(built.logger.setContext).toHaveBeenCalledWith(
        SampleGreeterService.name,
      );
      await expect(built.module.resolve(LoggerService)).resolves.toBe(
        built.logger,
      );
    });

    it("wires real dependencies from the imports and providers it is given", async () => {
      const fromImports = await buildTestingModule(SampleGreeterService, {
        imports: [SampleClockModule],
      });
      const fromProviders = await buildTestingModule(SampleGreeterService, {
        providers: [SampleClockService],
      });

      expect(fromImports.instance.greet("Ovid")).toMatch(/salve, Ovid$/u);
      expect(fromProviders.instance.greet("Ovid")).toMatch(/salve, Ovid$/u);
    });

    it("fails when the class under test has a dependency nothing provides", async () => {
      await expect(buildTestingModule(SampleGreeterService)).rejects.toThrow(
        /SampleClockService/u,
      );
    });
  });
});
