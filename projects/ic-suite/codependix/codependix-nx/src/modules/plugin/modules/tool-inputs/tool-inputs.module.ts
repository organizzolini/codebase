import { Module } from "@nestjs/common";

import { ToolInputsService } from "./tool-inputs.service";

/** Resolves cache inputs for the analysis packages a gate runs. */
@Module({
  controllers: [],
  exports: [ToolInputsService],
  imports: [],
  providers: [ToolInputsService],
})
export class ToolInputsModule {}
