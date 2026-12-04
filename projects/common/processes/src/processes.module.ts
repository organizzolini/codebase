import { Module } from "@nestjs/common";

import { ExecutionModule } from "./modules/execution/execution.module";
import { LocatorModule } from "./modules/locator/locator.module";
import { NxModule } from "./modules/nx/nx.module";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, location, and Nx.
 * Exports the four modules, so an importer gets their services.
 */
@Module({
  exports: [ExecutionModule, SupervisorModule, LocatorModule, NxModule],
  imports: [ExecutionModule, SupervisorModule, LocatorModule, NxModule],
})
export class ProcessesModule {}
