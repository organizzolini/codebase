import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../discovery/modules/source-files/source-files.module";

import { CssService } from "./css.service";

/**
 * NestJS module that provides Css source analysis.
 */
@Module({
  controllers: [],
  exports: [CssService],
  imports: [SourceFilesModule],
  providers: [CssService],
})
export class CssModule {}
