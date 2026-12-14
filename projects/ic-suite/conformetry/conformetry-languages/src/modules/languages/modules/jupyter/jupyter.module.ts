import { Module } from "@nestjs/common";

import { JsonModule } from "../json/json.module";
import { MarkdownModule } from "../markdown/markdown.module";
import { PythonModule } from "../python/python.module";

import { JupyterService } from "./jupyter.service";
import { JupyterNotebookModule } from "./modules/jupyter-notebook/jupyter-notebook.module";

/**
 * Provides the Jupyter notebook validator.
 *
 * Composes the JSON, markdown, and Python validators rather than
 * reimplementing any of them — a notebook is all three formats at once.
 */
@Module({
  controllers: [],
  exports: [JupyterService],
  imports: [JsonModule, JupyterNotebookModule, MarkdownModule, PythonModule],
  providers: [JupyterService],
})
export class JupyterModule {}
