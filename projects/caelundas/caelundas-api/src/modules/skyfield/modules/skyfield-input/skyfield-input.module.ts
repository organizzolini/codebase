import { Module } from "@nestjs/common";

import { SkyfieldInputService } from "./skyfield-input.service";

/**
 * Skyfield input module: reads what a query asks for: checks it and fills what it left out.
 */
@Module({
  controllers: [],
  exports: [SkyfieldInputService],
  imports: [],
  providers: [SkyfieldInputService],
})
export class SkyfieldInputModule {}
