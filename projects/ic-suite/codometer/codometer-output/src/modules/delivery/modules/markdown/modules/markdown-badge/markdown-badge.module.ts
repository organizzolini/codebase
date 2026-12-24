import { Module } from "@nestjs/common";

import { RenderFormatModule } from "../../../../../render-format/render-format.module";

import { MarkdownBadgeService } from "./markdown-badge.service";

/**
 * NestJS module that renders shields.io badges, the badge groups, and the custom statistic sections of a markdown report.
 */
@Module({
  controllers: [],
  exports: [MarkdownBadgeService],
  imports: [RenderFormatModule],
  providers: [MarkdownBadgeService],
})
export class MarkdownBadgeModule {}
