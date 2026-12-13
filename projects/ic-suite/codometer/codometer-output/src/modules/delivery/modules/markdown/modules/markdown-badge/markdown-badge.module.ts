import { Module } from "@nestjs/common";

import { RenderModule } from "../../../../../render/render.module";

import { MarkdownBadgeService } from "./markdown-badge.service";

/**
 * NestJS module that renders shields.io badges, the badge groups, and the custom statistic sections of a markdown report.
 */
@Module({
  controllers: [],
  exports: [MarkdownBadgeService],
  imports: [RenderModule],
  providers: [MarkdownBadgeService],
})
export class MarkdownBadgeModule {}
