import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { CommentComparisonCommand } from "./comment-comparison.command";
import { CommentComparisonService } from "./comment-comparison.service";
import { DescriptionSectionModule } from "./modules/description-section/description-section.module";

/** Provides the command that comments a comparison on a pull request. */
@Module({
  controllers: [],
  exports: [CommentComparisonCommand, CommentComparisonService],
  imports: [DescriptionSectionModule, LoggerModule, ProcessesModule],
  providers: [CommentComparisonCommand, CommentComparisonService],
})
export class CommentComparisonModule {}
