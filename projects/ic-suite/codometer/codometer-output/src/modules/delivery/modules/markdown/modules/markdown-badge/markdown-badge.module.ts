import { Module } from "@nestjs/common";

import { RenderModule } from "../../../../../render/render.module";

import { MarkdownBadgeService } from "./markdown-badge.service";

/**
 * NestJS module that renders one badge, and the sections beneath the badge groups.
 */
@Module({
  controllers: [],
  exports: [MarkdownBadgeService],
  imports: [RenderModule],
  providers: [MarkdownBadgeService],
})
export class MarkdownBadgeModule {}
