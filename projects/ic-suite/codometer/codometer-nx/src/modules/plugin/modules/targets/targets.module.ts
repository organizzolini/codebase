import { Module } from "@nestjs/common";

import { HashedFilesModule } from "../hashed-files/hashed-files.module";
import { MeasurementFilesModule } from "../measurement-files/measurement-files.module";

import { WeighedInputsModule } from "./modules/weighed-inputs/weighed-inputs.module";
import { TargetsService } from "./targets.service";

/** Provides the inferred targets of a project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [HashedFilesModule, MeasurementFilesModule, WeighedInputsModule],
  providers: [TargetsService],
})
export class TargetsModule {}
