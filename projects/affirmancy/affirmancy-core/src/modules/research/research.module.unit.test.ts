import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ResearchModule } from "./research.module";
import { ResearchService } from "./research.service";

describe(ResearchModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(ResearchModule, ResearchService);
    expectModuleExports(ResearchModule, ResearchService);
  });
});
