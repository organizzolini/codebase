import { ConfigurationModule } from "@conformetry/input";
import { InventoryModule, ReportingModule } from "@conformetry/output";
import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GenerationModule } from "../generation/generation.module";
import { InstanceDiscoveryModule } from "../instance-discovery/instance-discovery.module";
import { TemplateDiscoveryModule } from "../template-discovery/template-discovery.module";
import { ValidationModule } from "../validation/validation.module";

import { RunSelectionService } from "./run-selection.service";
import { RunModule } from "./run.module";
import { RunService } from "./run.service";

describe(RunModule, () => {
  it("provides RunSelectionService and RunService, exporting the run", () => {
    expectModuleProvides(RunModule, RunSelectionService, RunService);
    expectModuleExports(RunModule, RunService);
  });

  it("imports the layers the run reads and renders through", () => {
    expectModuleImports(
      RunModule,
      ConfigurationModule,
      GenerationModule,
      InstanceDiscoveryModule,
      InventoryModule,
      ReportingModule,
      TemplateDiscoveryModule,
      ValidationModule,
    );
  });
});
