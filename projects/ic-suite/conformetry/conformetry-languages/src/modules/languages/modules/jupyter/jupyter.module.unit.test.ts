import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { JsonComparisonModule } from "../json-comparison/json-comparison.module";
import { MarkdownModule } from "../markdown/markdown.module";
import { PythonBridgeModule } from "../python-bridge/python-bridge.module";

import { JupyterModule } from "./jupyter.module";
import { JupyterService } from "./jupyter.service";
import { JupyterNotebookModule } from "./modules/jupyter-notebook/jupyter-notebook.module";

describe(JupyterModule, () => {
  it("exports and provides JupyterService", () => {
    expectModuleExports(JupyterModule, JupyterService);
    expectModuleProvides(JupyterModule, JupyterService);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(
      JupyterModule,
      JsonComparisonModule,
      JupyterNotebookModule,
      MarkdownModule,
      PythonBridgeModule,
    );
  });
});
