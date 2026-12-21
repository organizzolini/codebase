import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CommentsService } from "./comments.service";
import { LanguageCommentsService } from "./language-comments.service";
import { CssCommentsModule } from "./modules/css-comments/css-comments.module";
import { HashCommentsModule } from "./modules/hash-comments/hash-comments.module";
import { HclCommentsModule } from "./modules/hcl-comments/hcl-comments.module";
import { SqlCommentsModule } from "./modules/sql-comments/sql-comments.module";
import { TypescriptCommentsModule } from "./modules/typescript-comments/typescript-comments.module";
import { YamlCommentsModule } from "./modules/yaml-comments/yaml-comments.module";

/**
 * NestJS module that provides comment-length measurement.
 *
 * One measuring service and one reader per comment syntax, so a language that
 * marks its comments differently is a new reader here rather than a second
 * definition of what a word is.
 */
@Module({
  controllers: [],
  exports: [
    CommentsService,
    CssCommentsModule,
    HashCommentsModule,
    HclCommentsModule,
    LanguageCommentsService,
    SqlCommentsModule,
    TypescriptCommentsModule,
    YamlCommentsModule,
  ],
  imports: [
    CssCommentsModule,
    HashCommentsModule,
    HclCommentsModule,
    LoggerModule,
    SqlCommentsModule,
    TypescriptCommentsModule,
    YamlCommentsModule,
  ],
  providers: [CommentsService, LanguageCommentsService],
})
export class CommentsModule {}
