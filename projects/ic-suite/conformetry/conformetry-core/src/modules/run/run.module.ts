import { ConfigurationModule } from "@conformetry/input";
import { InventoryModule, ReportingModule } from "@conformetry/output";
import { Module } from "@nestjs/common";

import { GenerationModule } from "../generation/generation.module";
import { ParentModule } from "../generation/modules/parent/parent.module";
import { InstanceDiscoveryModule } from "../instance-discovery/instance-discovery.module";
import { TemplateDiscoveryModule } from "../template-discovery/template-discovery.module";
import { ValidationModule } from "../validation/validation.module";

import { RunSelectionService } from "./run-selection.service";
import { RunService } from "./run.service";

/**
 * Provides the whole run behind the `conformetry` command and the Nx plugin:
 * resolve the configuration, analyze, render through the output layer, and
 * write.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    ConfigurationModule,
    GenerationModule,
    InstanceDiscoveryModule,
    InventoryModule,
    ParentModule,
    ReportingModule,
    TemplateDiscoveryModule,
    ValidationModule,
  ],
  providers: [RunSelectionService, RunService],
})
export class RunModule {}
