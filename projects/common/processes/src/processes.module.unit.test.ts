import { describe, expect, it } from "vitest";

import {
  bootModule,
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ExecutionModule } from "./modules/execution/execution.module";
import { ExecutionService } from "./modules/execution/execution.service";
import { LocatorModule } from "./modules/locator/locator.module";
import { LocatorService } from "./modules/locator/locator.service";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";
import { SupervisorService } from "./modules/supervisor/supervisor.service";
import { ProcessesModule } from "./processes.module";

describe(ProcessesModule, () => {
  it("imports the execution, supervisor, and locator modules", () => {
    expect.hasAssertions();

    expectModuleImports(
      ProcessesModule,
      ExecutionModule,
      SupervisorModule,
      LocatorModule,
    );
  });

  it("exports the execution, supervisor, and locator modules so importers get their services", () => {
    expect.hasAssertions();

    expectModuleExports(
      ProcessesModule,
      ExecutionModule,
      SupervisorModule,
      LocatorModule,
    );
  });

  it("boots with every dependency resolved", async () => {
    expect.hasAssertions();

    const built = await bootModule(ProcessesModule);

    expect(built.get(ExecutionService)).toBeInstanceOf(ExecutionService);
    expect(built.get(SupervisorService)).toBeInstanceOf(SupervisorService);
    expect(built.get(LocatorService)).toBeInstanceOf(LocatorService);
  });
});
