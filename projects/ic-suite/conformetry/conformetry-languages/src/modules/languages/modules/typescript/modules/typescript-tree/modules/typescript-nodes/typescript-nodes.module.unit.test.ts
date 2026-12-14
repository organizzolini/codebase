import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TypescriptNodesModule } from "./typescript-nodes.module";
import { TypescriptNodesService } from "./typescript-nodes.service";

describe(TypescriptNodesModule, () => {
  it("exports and provides TypescriptNodesService", () => {
    expectModuleExports(TypescriptNodesModule, TypescriptNodesService);
    expectModuleProvides(TypescriptNodesModule, TypescriptNodesService);
  });
});
