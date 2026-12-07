import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ReportCodometerChangesCommand } from "./report-codometer-changes.command";
import { ReportCodometerChangesModule } from "./report-codometer-changes.module";
import { ReportCodometerChangesService } from "./report-codometer-changes.service";

describe(ReportCodometerChangesModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(
      ReportCodometerChangesModule,
      LoggerModule,
      ProcessesModule,
    );
    expectModuleProvides(
      ReportCodometerChangesModule,
      ReportCodometerChangesCommand,
      ReportCodometerChangesService,
    );
  });
});
