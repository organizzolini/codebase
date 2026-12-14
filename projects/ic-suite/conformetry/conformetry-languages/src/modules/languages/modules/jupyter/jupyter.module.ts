import { Module } from "@nestjs/common";

import { JsonComparisonModule } from "../json-comparison/json-comparison.module";
import { MarkdownModule } from "../markdown/markdown.module";
import { PythonBridgeModule } from "../python-bridge/python-bridge.module";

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
  imports: [
    JsonComparisonModule,
    JupyterNotebookModule,
    MarkdownModule,
    PythonBridgeModule,
  ],
  providers: [JupyterService],
})
export class JupyterModule {}
