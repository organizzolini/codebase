import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { TaskOutputsModule } from "@codebase/processes";

import { WeighedFilesModule } from "../../../weighed-files/weighed-files.module";

import { MeasurementFilesService } from "./measurement-files.service";

/** Provides the files each project's measurements read and write. */
@Module({
  controllers: [],
  exports: [MeasurementFilesService],
  imports: [ConfigurationModule, TaskOutputsModule, WeighedFilesModule],
  providers: [MeasurementFilesService],
})
export class MeasurementFilesModule {}
