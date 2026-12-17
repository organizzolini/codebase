import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareBrewModule } from "../software-brew/software-brew.module";

import { SoftwarePythonService } from "./software-python.service";

/** Provides the software python installer. */
@Module({
  controllers: [],
  exports: [SoftwarePythonService],
  imports: [LoggerModule, ProcessesModule, SoftwareBrewModule],
  providers: [SoftwarePythonService],
})
export class SoftwarePythonModule {}
