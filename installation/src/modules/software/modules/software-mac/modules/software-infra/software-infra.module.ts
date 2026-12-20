import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareBrewModule } from "../../../software-brew/software-brew.module";

import { SoftwareInfraService } from "./software-infra.service";

/** Provides the software infra installer. */
@Module({
  controllers: [],
  exports: [SoftwareInfraService],
  imports: [LoggerModule, ProcessesModule, SoftwareBrewModule],
  providers: [SoftwareInfraService],
})
export class SoftwareInfraModule {}
