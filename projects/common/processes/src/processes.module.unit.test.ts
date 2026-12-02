import { describe, expect, it } from "vitest";

import {
  bootModule,
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { CommandLocatorModule } from "./modules/command-locator/command-locator.module";
import { CommandLocatorService } from "./modules/command-locator/command-locator.service";
import { ExecutionModule } from "./modules/execution/execution.module";
import { ExecutionService } from "./modules/execution/execution.service";
import { ProcessSupervisorModule } from "./modules/process-supervisor/process-supervisor.module";
import { ProcessSupervisorService } from "./modules/process-supervisor/process-supervisor.service";
import { ProcessesModule } from "./processes.module";

describe(ProcessesModule, () => {
  it("imports the execution, supervisor, and locator modules", () => {
    expect.hasAssertions();

    expectModuleImports(
      ProcessesModule,
      ExecutionModule,
      ProcessSupervisorModule,
      CommandLocatorModule,
    );
  });

  it("exports the execution, supervisor, and locator modules so importers get their services", () => {
    expect.hasAssertions();

    expectModuleExports(
      ProcessesModule,
      ExecutionModule,
      ProcessSupervisorModule,
      CommandLocatorModule,
    );
  });

  it("boots with every dependency resolved", async () => {
    expect.hasAssertions();

    const built = await bootModule(ProcessesModule);

    expect(built.get(ExecutionService)).toBeInstanceOf(ExecutionService);
    expect(built.get(ProcessSupervisorService)).toBeInstanceOf(
      ProcessSupervisorService,
    );
    expect(built.get(CommandLocatorService)).toBeInstanceOf(
      CommandLocatorService,
    );
  });
});
