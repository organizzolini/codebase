import { Module } from "@nestjs/common";

import { TargetsService } from "./targets.service";

/** Builds the targets this plugin infers. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [],
  providers: [TargetsService],
})
export class TargetsModule {}
