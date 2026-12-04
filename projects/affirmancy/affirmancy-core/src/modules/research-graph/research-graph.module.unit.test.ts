import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ResearchGraphModule } from "./research-graph.module";
import { ResearchGraphService } from "./research-graph.service";

describe(ResearchGraphModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(ResearchGraphModule, ResearchGraphService);
    expectModuleExports(ResearchGraphModule, ResearchGraphService);
  });
});
