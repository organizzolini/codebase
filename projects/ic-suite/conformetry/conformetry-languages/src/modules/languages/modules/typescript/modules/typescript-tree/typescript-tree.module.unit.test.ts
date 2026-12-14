import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TypescriptNodesModule } from "./modules/typescript-nodes/typescript-nodes.module";
import { TypescriptTreeModule } from "./typescript-tree.module";
import { TypescriptTreeService } from "./typescript-tree.service";

describe(TypescriptTreeModule, () => {
  it("exports and provides TypescriptTreeService", () => {
    expectModuleExports(TypescriptTreeModule, TypescriptTreeService);
    expectModuleProvides(TypescriptTreeModule, TypescriptTreeService);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(TypescriptTreeModule, TypescriptNodesModule);
  });
});
