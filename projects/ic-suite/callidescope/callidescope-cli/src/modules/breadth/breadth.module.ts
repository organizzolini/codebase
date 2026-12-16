import { AddressLookupModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { BreadthCommand } from "./breadth.command";

/**
 * NestJS module that wires the `breadth` command.
 */
@Module({
  controllers: [],
  exports: [BreadthCommand],
  imports: [AddressLookupModule, ConfigurationModule, LoggerModule],
  providers: [BreadthCommand],
})
export class BreadthModule {}
