import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryGraphModule } from "./boundary-graph.module";
import { BoundaryGraphService } from "./boundary-graph.service";

describe(BoundaryGraphModule, () => {
  it("exports and provides BoundaryGraphService", () => {
    expectModuleExports(BoundaryGraphModule, BoundaryGraphService);
    expectModuleProvides(BoundaryGraphModule, BoundaryGraphService);
  });
});
