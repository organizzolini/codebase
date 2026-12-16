import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PythonProjectModule } from "./python-project.module";
import { PythonProjectService } from "./python-project.service";

describe(PythonProjectModule, () => {
  it("exports and provides PythonProjectService", () => {
    expectModuleExports(PythonProjectModule, PythonProjectService);
    expectModuleProvides(PythonProjectModule, PythonProjectService);
  });
});
