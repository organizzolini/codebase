import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ReporterModule } from "../reporter/reporter.module";

import { DependenciesCommand } from "./dependencies.command";
import { DependenciesService } from "./dependencies.service";

/** Provides the command that installs the workspace's dependencies. */
@Module({
  controllers: [],
  exports: [DependenciesCommand, DependenciesService],
  imports: [LoggerModule, ProcessesModule, ReporterModule],
  providers: [DependenciesCommand, DependenciesService],
})
export class DependenciesModule {}
