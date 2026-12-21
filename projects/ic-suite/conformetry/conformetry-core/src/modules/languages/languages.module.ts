import { Module } from "@nestjs/common";

import { LanguagesService } from "./languages.service";
import { JsonModule } from "./modules/json/json.module";
import { JupyterModule } from "./modules/jupyter/jupyter.module";
import { MarkdownModule } from "./modules/markdown/markdown.module";
import { PythonModule } from "./modules/python/python.module";
import { TextModule } from "./modules/text/text.module";
import { TypescriptModule } from "./modules/typescript/typescript.module";

/**
 * The one module a host imports to get every Language.
 *
 * Each Language also has its own module. Hosts usually want all of them, since
 * the Fallback makes the text Language a floor under every run.
 */
@Module({
  controllers: [],
  exports: [
    JsonModule,
    JupyterModule,
    LanguagesService,
    MarkdownModule,
    PythonModule,
    TextModule,
    TypescriptModule,
  ],
  imports: [
    JsonModule,
    JupyterModule,
    MarkdownModule,
    PythonModule,
    TextModule,
    TypescriptModule,
  ],
  providers: [LanguagesService],
})
export class LanguagesModule {}
