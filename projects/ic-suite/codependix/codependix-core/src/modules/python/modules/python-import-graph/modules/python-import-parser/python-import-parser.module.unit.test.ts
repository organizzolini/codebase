import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PythonImportParserModule } from "./python-import-parser.module";
import { PythonImportParserService } from "./python-import-parser.service";

describe(PythonImportParserModule, () => {
  it("exports and provides PythonImportParserService", () => {
    expectModuleExports(PythonImportParserModule, PythonImportParserService);
    expectModuleProvides(PythonImportParserModule, PythonImportParserService);
  });
});
