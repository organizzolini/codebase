import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { NeighborhoodModule } from "../../../neighborhood/neighborhood.module";

import { RunContextService } from "./run-context.service";

/**
 * Wires run-context resolution to the configuration and project graph it
 * reads, which are the only two things a run has to resolve before any pass
 * can run.
 */
@Module({
  controllers: [],
  exports: [RunContextService],
  imports: [ConfigurationModule, NeighborhoodModule],
  providers: [RunContextService],
})
export class RunContextModule {}
