import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareBrewService } from "./software-brew.service";

/** Provides the software brew installer. */
@Module({
  controllers: [],
  exports: [SoftwareBrewService],
  imports: [LoggerModule, ProcessesModule],
  providers: [SoftwareBrewService],
})
export class SoftwareBrewModule {}
