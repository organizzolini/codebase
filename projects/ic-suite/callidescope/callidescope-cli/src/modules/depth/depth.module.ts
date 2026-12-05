import { ConfigurationModule } from "@callidescope/configuration";
import { AddressReportModule } from "@callidescope/output";
import { GraphModule } from "@callidescope/trace";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AddressLookupModule } from "../address-lookup/address-lookup.module";

import { DepthCommand } from "./depth.command";

/**
 * NestJS module that wires the `depth` command.
 */
@Module({
  controllers: [],
  exports: [DepthCommand],
  imports: [
    AddressLookupModule,
    AddressReportModule,
    GraphModule,
    ConfigurationModule,
    LoggerModule,
  ],
  providers: [DepthCommand],
})
export class DepthModule {}
