import { Module } from "@nestjs/common";

import { IgnoreRulesService } from "./ignore-rules.service";

/**
 * NestJS module that reads and applies gitignore-syntax rules.
 */
@Module({
  controllers: [],
  exports: [IgnoreRulesService],
  imports: [],
  providers: [IgnoreRulesService],
})
export class IgnoreRulesModule {}
