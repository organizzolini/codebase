import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { MarkdownService } from "./markdown.service";
import { MarkdownBadgeModule } from "./modules/markdown-badge/markdown-badge.module";
import { MarkdownGroupsModule } from "./modules/markdown-groups/markdown-groups.module";

/**
 * NestJS module that provides markdown badge block writing.
 */
@Module({
  controllers: [],
  exports: [MarkdownService],
  imports: [LoggerModule, MarkdownBadgeModule, MarkdownGroupsModule],
  providers: [MarkdownService],
})
export class MarkdownModule {}
