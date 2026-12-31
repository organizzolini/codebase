import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../discovery/modules/source-files/source-files.module";
import { JsonModule } from "../json/json.module";
import { MarkdownModule } from "../markdown/markdown.module";
import { PythonModule } from "../python/python.module";

import { JupyterService } from "./jupyter.service";

/**
 * NestJS module that measures notebooks through the JSON, Python, and
 * markdown analyzers it composes.
 */
@Module({
  controllers: [],
  exports: [JupyterService],
  imports: [JsonModule, SourceFilesModule, MarkdownModule, PythonModule],
  providers: [JupyterService],
})
export class JupyterModule {}
