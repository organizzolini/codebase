import { Module } from "@nestjs/common";

import { ScratchService } from "./scratch.service";

/**
 * Scratch module: makes the temporary folders of one run.
 */
@Module({
  controllers: [],
  exports: [ScratchService],
  imports: [],
  providers: [ScratchService],
})
export class ScratchModule {}
