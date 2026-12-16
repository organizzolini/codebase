import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TypescriptCommentsModule } from "./modules/typescript-comments/typescript-comments.module";
import { TypescriptTreeModule } from "./modules/typescript-tree/typescript-tree.module";
import { TypescriptModule } from "./typescript.module";
import { TypescriptService } from "./typescript.service";

describe(TypescriptModule, () => {
  it("exports and provides TypescriptService", () => {
    expectModuleExports(TypescriptModule, TypescriptService);
    expectModuleProvides(TypescriptModule, TypescriptService);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(
      TypescriptModule,
      TypescriptCommentsModule,
      TypescriptTreeModule,
    );
  });
});
