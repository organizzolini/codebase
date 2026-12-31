import { InputsModule } from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { TaskOutputsModule } from "@codebase/processes";

import { WeighedFilesService } from "./weighed-files.service";

/** Provides what a configuration weighs beside its source, and whether something builds it. */
@Module({
  controllers: [],
  exports: [WeighedFilesService],
  imports: [ConfigurationModule, InputsModule, TaskOutputsModule],
  providers: [WeighedFilesService],
})
export class WeighedFilesModule {}
