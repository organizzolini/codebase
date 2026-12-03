import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SemanticGraphModule } from "./semantic-graph.module";
import { SemanticGraphService } from "./semantic-graph.service";

describe(SemanticGraphModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(SemanticGraphModule, SemanticGraphService);
    expectModuleExports(SemanticGraphModule, SemanticGraphService);
  });
});
