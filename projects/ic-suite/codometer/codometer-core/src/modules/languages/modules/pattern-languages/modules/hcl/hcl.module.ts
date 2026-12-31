import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../../../discovery/modules/source-files/source-files.module";
import { SyntaxModule } from "../../../../../syntax/syntax.module";

import { HclService } from "./hcl.service";

/**
 * NestJS module that provides Hcl source analysis.
 */
@Module({
  controllers: [],
  exports: [HclService],
  imports: [SyntaxModule, SourceFilesModule],
  providers: [HclService],
})
export class HclModule {}
