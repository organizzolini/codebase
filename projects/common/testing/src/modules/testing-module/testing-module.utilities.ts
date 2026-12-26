import { createMock } from "@golevelup/ts-vitest";
import { Test } from "@nestjs/testing";
import { onTestFinished } from "vitest";

import { LoggerService } from "@codebase/observability";

import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "./testing-module.types";
import type { LoggerServiceContract } from "@codebase/observability";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { DynamicModule, Type } from "@nestjs/common";
import type { TestingModule } from "@nestjs/testing";

// 🌎 Public Functions

/** Boots a root module with its real providers, closing it once the running test finishes. */
export async function bootModule(
  module: DynamicModule | Type<unknown>,
): Promise<TestingModule> {
  const compiled = await Test.createTestingModule({
    imports: [module],
  }).compile();

  onTestFinished(async () => {
    await compiled.close();
  });

  return compiled;
}

/**
 * Compiles a testing module around the class, with a logger mock and a deep
 * mock per `mocks` class; resolving fails on any unprovided dependency.
 */
export async function buildTestingModule<Target>(
  target: Type<Target>,
  options: TestingModuleOptions = {},
): Promise<BuiltTestingModule<Target>> {
  const { imports = [], mocks = [], providers = [] } = options;
  const logger = createMock<LoggerServiceContract>();
  const module = await Test.createTestingModule({
    imports,
    providers: [
      target,
      { provide: LoggerService, useValue: logger },
      ...mocks.map((token) => ({ provide: token, useValue: createMock() })),
      ...providers,
    ],
  }).compile();

  return {
    instance: await module.resolve(target),
    logger,
    mock: <Dependency>(token: Type<Dependency>) =>
      module.get<Dependency, DeepMocked<Dependency>>(token),
    module,
  };
}

// 🔏 Private Functions
