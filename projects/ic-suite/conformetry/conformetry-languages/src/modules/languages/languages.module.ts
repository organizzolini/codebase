import { Module } from "@nestjs/common";

import { LanguagesService } from "./languages.service";
import { JsonComparisonModule } from "./modules/json-comparison/json-comparison.module";
import { JsonModule } from "./modules/json/json.module";
import { JupyterModule } from "./modules/jupyter/jupyter.module";
import { MarkdownModule } from "./modules/markdown/markdown.module";
import { PythonBridgeModule } from "./modules/python-bridge/python-bridge.module";
import { PythonModule } from "./modules/python/python.module";
import { TextModule } from "./modules/text/text.module";
import { TypescriptModule } from "./modules/typescript/typescript.module";

/**
 * The one module a host imports to get every Language.
 *
 * Each Language also has its own module. Hosts usually want all of them, since
 * the Fallback makes the text Language a floor under every run. The JSON
 * comparison and the Python bridge are shared by more than one Language, so
 * they are re-exported here too.
 */
@Module({
  controllers: [],
  exports: [
    JsonComparisonModule,
    JsonModule,
    JupyterModule,
    LanguagesService,
    MarkdownModule,
    PythonBridgeModule,
    PythonModule,
    TextModule,
    TypescriptModule,
  ],
  imports: [
    JsonComparisonModule,
    JsonModule,
    JupyterModule,
    MarkdownModule,
    PythonBridgeModule,
    PythonModule,
    TextModule,
    TypescriptModule,
  ],
  providers: [LanguagesService],
})
export class LanguagesModule {}
