import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AffirmationGraphModule } from "./affirmation-graph.module";
import { AffirmationGraphService } from "./affirmation-graph.service";

describe(AffirmationGraphModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(AffirmationGraphModule, AffirmationGraphService);
    expectModuleExports(AffirmationGraphModule, AffirmationGraphService);
  });
});
