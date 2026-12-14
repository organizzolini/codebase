import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { JupyterNotebookModule } from "./jupyter-notebook.module";
import { JupyterNotebookService } from "./jupyter-notebook.service";

describe(JupyterNotebookModule, () => {
  it("exports and provides JupyterNotebookService", () => {
    expectModuleExports(JupyterNotebookModule, JupyterNotebookService);
    expectModuleProvides(JupyterNotebookModule, JupyterNotebookService);
  });
});
