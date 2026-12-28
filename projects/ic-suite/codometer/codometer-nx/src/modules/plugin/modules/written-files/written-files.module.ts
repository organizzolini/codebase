import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { TaskOutputsModule } from "@codebase/processes";

import { WrittenFilesService } from "./written-files.service";

/** Provides the files each project's build measurement writes. */
@Module({
  controllers: [],
  exports: [WrittenFilesService],
  imports: [ConfigurationModule, TaskOutputsModule],
  providers: [WrittenFilesService],
})
export class WrittenFilesModule {}
