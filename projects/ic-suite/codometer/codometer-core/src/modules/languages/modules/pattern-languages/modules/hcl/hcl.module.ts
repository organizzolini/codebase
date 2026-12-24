import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SyntaxModule } from "../../../../../syntax/syntax.module";

import { HclService } from "./hcl.service";

/**
 * NestJS module that provides Hcl source analysis.
 */
@Module({
  controllers: [],
  exports: [HclService],
  imports: [SyntaxModule, LoggerModule],
  providers: [HclService],
})
export class HclModule {}
