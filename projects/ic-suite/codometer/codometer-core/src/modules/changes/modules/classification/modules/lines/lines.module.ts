import { Module } from "@nestjs/common";

import { LinesService } from "./lines.service";

/**
 * Lines module: compares two pieces of code line by line.
 */
@Module({
  controllers: [],
  exports: [LinesService],
  imports: [],
  providers: [LinesService],
})
export class LinesModule {}
