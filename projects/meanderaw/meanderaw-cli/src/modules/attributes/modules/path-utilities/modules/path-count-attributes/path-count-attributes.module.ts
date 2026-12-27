import { Module } from "@nestjs/common";

import { PathUtilitiesModule } from "../../path-utilities.module";
import { ConnectivityModule } from "../connectivity/connectivity.module";

import { PathCountAttributesService } from "./path-count-attributes.service";

/**
 * Provides and exports the evaluators of every path count: pieces, loops,
 * free ends, border touches, turns, and tile crossings.
 */
@Module({
  controllers: [],
  exports: [PathCountAttributesService],
  imports: [ConnectivityModule, PathUtilitiesModule],
  providers: [PathCountAttributesService],
})
export class PathCountAttributesModule {}
