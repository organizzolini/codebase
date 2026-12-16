import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PythonImportGraphModule } from "./python-import-graph.module";
import { PythonImportGraphService } from "./python-import-graph.service";

describe(PythonImportGraphModule, () => {
  it("exports and provides PythonImportGraphService", () => {
    expectModuleExports(PythonImportGraphModule, PythonImportGraphService);
    expectModuleProvides(PythonImportGraphModule, PythonImportGraphService);
  });
});
