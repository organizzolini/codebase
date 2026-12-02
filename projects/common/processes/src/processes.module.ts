import { Module } from "@nestjs/common";

import { CommandLocatorModule } from "./modules/command-locator/command-locator.module";
import { ExecutionModule } from "./modules/execution/execution.module";
import { ProcessSupervisorModule } from "./modules/process-supervisor/process-supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, and location.
 * Exports the three modules, so an importer gets their services.
 */
@Module({
  exports: [ExecutionModule, ProcessSupervisorModule, CommandLocatorModule],
  imports: [ExecutionModule, ProcessSupervisorModule, CommandLocatorModule],
})
export class ProcessesModule {}
