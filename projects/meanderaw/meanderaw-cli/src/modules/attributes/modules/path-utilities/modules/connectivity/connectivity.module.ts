import { Module } from "@nestjs/common";

import { GraphModule } from "../../../../../graph/graph.module";

import { ConnectivityService } from "./connectivity.service";

/**
 * Provides and exports the one stateless `ConnectivityService` that
 * `AttributesService` and the path evaluators read a Code's ink graph through.
 * It imports `GraphModule` for the component walk that service counts with.
 */
@Module({
  controllers: [],
  exports: [ConnectivityService],
  imports: [GraphModule],
  providers: [ConnectivityService],
})
export class ConnectivityModule {}
