import { Module } from "@nestjs/common";

import { WeighedFilesModule } from "../../../../../weighed-files/weighed-files.module";

import { WeighedInputsService } from "./weighed-inputs.service";

/** Provides the inputs that hash what a build measure weighs. */
@Module({
  controllers: [],
  exports: [WeighedInputsService],
  imports: [WeighedFilesModule],
  providers: [WeighedInputsService],
})
export class WeighedInputsModule {}
