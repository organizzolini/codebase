import { Module } from "@nestjs/common";

import { CommentsModule } from "../comments/comments.module";

import { LanguagesService } from "./languages.service";
import { CssModule } from "./modules/css/css.module";
import { JsonModule } from "./modules/json/json.module";
import { JupyterModule } from "./modules/jupyter/jupyter.module";
import { MarkdownModule } from "./modules/markdown/markdown.module";
import { PatternLanguagesModule } from "./modules/pattern-languages/pattern-languages.module";
import { PythonModule } from "./modules/python/python.module";
import { TypescriptModule } from "./modules/typescript/typescript.module";
import { YamlModule } from "./modules/yaml/yaml.module";

/**
 * NestJS module that gathers every language analyzer behind one service.
 */
@Module({
  controllers: [],
  exports: [LanguagesService],
  imports: [
    CommentsModule,
    CssModule,
    JsonModule,
    JupyterModule,
    MarkdownModule,
    PatternLanguagesModule,
    PythonModule,
    TypescriptModule,
    YamlModule,
  ],
  providers: [LanguagesService],
})
export class LanguagesModule {}
