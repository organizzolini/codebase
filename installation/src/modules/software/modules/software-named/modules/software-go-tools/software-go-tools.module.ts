import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareBrewModule } from "../../../software-brew/software-brew.module";

import { SoftwareGoToolsService } from "./software-go-tools.service";

/** Provides the software go tools installer. */
@Module({
  controllers: [],
  exports: [SoftwareGoToolsService],
  imports: [LoggerModule, ProcessesModule, SoftwareBrewModule],
  providers: [SoftwareGoToolsService],
})
export class SoftwareGoToolsModule {}
