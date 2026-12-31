import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../discovery/modules/source-files/source-files.module";

import { MarkdownService } from "./markdown.service";

/**
 * Provides structural measurement of markdown documents.
 */
@Module({
  controllers: [],
  exports: [MarkdownService],
  imports: [SourceFilesModule],
  providers: [MarkdownService],
})
export class MarkdownModule {}
