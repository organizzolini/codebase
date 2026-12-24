import { Module } from "@nestjs/common";

import { SourceScopeService } from "./source-scope.service";

/**
 * NestJS module that narrows a configuration to the source tree.
 */
@Module({
  controllers: [],
  exports: [SourceScopeService],
  imports: [],
  providers: [SourceScopeService],
})
export class SourceScopeModule {}
