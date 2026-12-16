import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PythonBridgeModule } from "./modules/python-bridge/python-bridge.module";
import { PythonModule } from "./python.module";
import { PythonService } from "./python.service";

describe(PythonModule, () => {
  it("exports and provides PythonService", () => {
    expectModuleExports(PythonModule, PythonService);
    expectModuleProvides(PythonModule, PythonService);
  });

  it("re-exports the module it publishes", () => {
    expectModuleExports(PythonModule, PythonBridgeModule);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(PythonModule, PythonBridgeModule);
  });
});
