import { Module } from "@nestjs/common";

import { ToolInputsModule } from "../tool-inputs/tool-inputs.module";

import { TsconfigInputsService } from "./tsconfig-inputs.service";

/** Resolves cache inputs for the root tsconfig and its extends chain. */
@Module({
  controllers: [],
  exports: [TsconfigInputsService],
  imports: [ToolInputsModule],
  providers: [TsconfigInputsService],
})
export class TsconfigInputsModule {}
