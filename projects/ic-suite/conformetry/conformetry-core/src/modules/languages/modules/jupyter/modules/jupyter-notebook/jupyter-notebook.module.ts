import { Module } from "@nestjs/common";

import { JupyterNotebookService } from "./jupyter-notebook.service";

/**
 * Reads the `.ipynb` format into something comparable.
 */
@Module({
  controllers: [],
  exports: [JupyterNotebookService],
  imports: [],
  providers: [JupyterNotebookService],
})
export class JupyterNotebookModule {}
