import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TypescriptProjectModule } from "./typescript-project.module";
import { TypescriptProjectService } from "./typescript-project.service";

describe(TypescriptProjectModule, () => {
  it("exports and provides TypescriptProjectService", () => {
    expectModuleExports(TypescriptProjectModule, TypescriptProjectService);
    expectModuleProvides(TypescriptProjectModule, TypescriptProjectService);
  });
});
