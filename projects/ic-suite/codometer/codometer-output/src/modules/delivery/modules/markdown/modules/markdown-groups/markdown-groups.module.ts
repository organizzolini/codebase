import { Module } from "@nestjs/common";

import { MarkdownBadgeModule } from "../markdown-badge/markdown-badge.module";

import { MarkdownGroupsService } from "./markdown-groups.service";

/**
 * NestJS module that assembles the badge group of each language a report measured.
 */
@Module({
  controllers: [],
  exports: [MarkdownGroupsService],
  imports: [MarkdownBadgeModule],
  providers: [MarkdownGroupsService],
})
export class MarkdownGroupsModule {}
