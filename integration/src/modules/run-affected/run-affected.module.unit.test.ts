import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RunAffectedCommand } from "./run-affected.command";
import { RunAffectedModule } from "./run-affected.module";
import { RunAffectedService } from "./run-affected.service";

describe(RunAffectedModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(RunAffectedModule, LoggerModule, ProcessesModule);
    expectModuleProvides(
      RunAffectedModule,
      RunAffectedCommand,
      RunAffectedService,
    );
  });
});
