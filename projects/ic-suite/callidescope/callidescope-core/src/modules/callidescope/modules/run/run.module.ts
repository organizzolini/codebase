import { ConfigurationModule } from "@callidescope/input";
import {
  OutputJsonModule,
  ReportModule,
  WriteDestinationsModule,
} from "@callidescope/output";
import { Module } from "@nestjs/common";

import { CallablesModule } from "../../../callables/callables.module";

import { RunService } from "./run.service";

/**
 * NestJS module that wires the run's resolving, rendering, and writing.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    CallablesModule,
    ConfigurationModule,
    OutputJsonModule,
    ReportModule,
    WriteDestinationsModule,
  ],
  providers: [RunService],
})
export class RunModule {}
