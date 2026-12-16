import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FacetAssignmentModule } from "./facet-assignment.module";
import { FacetAssignmentService } from "./facet-assignment.service";

describe(FacetAssignmentModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(FacetAssignmentModule, FacetAssignmentService);
    expectModuleExports(FacetAssignmentModule, FacetAssignmentService);
  });
});
