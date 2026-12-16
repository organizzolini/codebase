import { AddressLookupModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { DepthCommand } from "./depth.command";

/**
 * NestJS module that wires the `depth` command.
 */
@Module({
  controllers: [],
  exports: [DepthCommand],
  imports: [AddressLookupModule, ConfigurationModule, LoggerModule],
  providers: [DepthCommand],
})
export class DepthModule {}
