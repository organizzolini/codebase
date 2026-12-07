import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { RenderModule } from "../render/render.module";

import { MarkdownBadgeService } from "./markdown-badge.service";
import { MarkdownGroupsService } from "./markdown-groups.service";
import { MarkdownService } from "./markdown.service";

/**
 * NestJS module that provides markdown badge block writing.
 */
@Module({
  controllers: [],
  exports: [MarkdownService],
  imports: [LoggerModule, RenderModule],
  providers: [MarkdownBadgeService, MarkdownGroupsService, MarkdownService],
})
export class MarkdownModule {}
