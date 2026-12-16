import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RenderingModule } from "../rendering/rendering.module";

import { GenerationModule } from "./generation.module";
import { GenerationService } from "./generation.service";
import { ParentModule } from "./modules/parent/parent.module";

describe(GenerationModule, () => {
  it("provides GenerationService and exports it with ParentModule", () => {
    expectModuleProvides(GenerationModule, GenerationService);
    expectModuleExports(GenerationModule, GenerationService, ParentModule);
  });

  it("imports the modules generation is assembled from", () => {
    expectModuleImports(GenerationModule, ParentModule, RenderingModule);
  });
});
