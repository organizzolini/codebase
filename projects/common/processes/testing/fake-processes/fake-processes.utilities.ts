import { createRequire } from "node:module";
import path from "node:path";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ExecutionService,
  GithubService,
  GitService,
  HelmService,
  LocatorService,
  NxService,
  SupervisorService,
} from "../../src/index";

import { FakeExecutionService } from "./fake-execution.service";
import { FakeLocatorService } from "./fake-locator.service";
import { FakeSupervisorService } from "./fake-supervisor.service";

import type { Command, ExecutionResult } from "../../src/index";
import type { FakeExecutionCall } from "./fake-processes.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { Provider, Type } from "@nestjs/common";

// 🌎 Public Functions

/**
 * Compiles a testing module around the class with the fakes bound in place of
 * the real services, and returns the fake alongside it.
 */
export async function buildProcessesTestingModule<Target>(
  target: Type<Target>,
  options: TestingModuleOptions = {},
): Promise<
  Awaited<ReturnType<typeof buildTestingModule<Target>>> & {
    fake: ReturnType<typeof createProcessesFake>;
  }
> {
  const fake = createProcessesFake();
  const built = await buildTestingModule(target, {
    ...options,
    providers: [...fake.providers, ...(options.providers ?? [])],
  });

  return { ...built, fake };
}

/**
 * Builds the execution, supervisor and locator fakes, wired so the supervisor
 * runs through the execution fake.
 */
export function createProcessesFake(): {
  calls: FakeExecutionCall[];
  commands: string[];
  execution: FakeExecutionService;
  locator: FakeLocatorService;
  missing: (command: string) => void;
  providers: Provider[];
  script: (command: Command, result?: Partial<ExecutionResult>) => void;
  supervisor: FakeSupervisorService;
} {
  const execution = new FakeExecutionService();
  const locator = new FakeLocatorService();
  const supervisor = new FakeSupervisorService(execution);

  return {
    calls: execution.calls,
    commands: execution.commands,
    execution,
    locator,
    missing: (command) => {
      locator.missing(command);
    },
    providers: [
      { provide: ExecutionService, useValue: execution },
      { provide: LocatorService, useValue: locator },
      NxService,
      GitService,
      GithubService,
      HelmService,
      { provide: SupervisorService, useValue: supervisor },
    ],
    script: (command, result) => {
      execution.script(command, result);
    },
    supervisor,
  };
}

/** The line `NxService` runs for `nx <args>`, as the fake records it. */
export function nxCommandLine(args: string): string {
  const manifest = createRequire(import.meta.url).resolve("nx/package.json");
  const nx = path.join(path.dirname(manifest), "dist/bin/nx.js");

  return `${process.execPath} ${nx} ${args}`;
}

// 🔏 Private Functions
