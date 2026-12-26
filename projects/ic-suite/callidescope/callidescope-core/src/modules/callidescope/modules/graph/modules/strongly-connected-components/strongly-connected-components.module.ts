import { Module } from "@nestjs/common";

import { StronglyConnectedComponentsService } from "./strongly-connected-components.service";

/**
 * Provides the cycle condensation of a directed graph.
 */
@Module({
  controllers: [],
  exports: [StronglyConnectedComponentsService],
  imports: [],
  providers: [StronglyConnectedComponentsService],
})
export class StronglyConnectedComponentsModule {}
