import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ReporterModule } from "../reporter/reporter.module";

import { LocalServicesCommand } from "./local-services.command";
import { LocalServicesService } from "./local-services.service";

/** Starts the Docker daemon and the Postgres container that development needs. */
@Module({
  controllers: [],
  exports: [LocalServicesCommand, LocalServicesService],
  imports: [LoggerModule, ProcessesModule, ReporterModule],
  providers: [LocalServicesCommand, LocalServicesService],
})
export class LocalServicesModule {}
