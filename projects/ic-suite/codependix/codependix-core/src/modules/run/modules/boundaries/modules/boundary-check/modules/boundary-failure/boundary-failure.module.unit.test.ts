import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryFailureModule } from "./boundary-failure.module";
import { BoundaryFailureService } from "./boundary-failure.service";

describe(BoundaryFailureModule, () => {
  it("exports and provides BoundaryFailureService", () => {
    expectModuleExports(BoundaryFailureModule, BoundaryFailureService);
    expectModuleProvides(BoundaryFailureModule, BoundaryFailureService);
  });
});
