import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PythonBridgeModule } from "./python-bridge.module";
import { PythonBridgeService } from "./python-bridge.service";

describe(PythonBridgeModule, () => {
  it("exports and provides PythonBridgeService", () => {
    expectModuleExports(PythonBridgeModule, PythonBridgeService);
    expectModuleProvides(PythonBridgeModule, PythonBridgeService);
  });
});
