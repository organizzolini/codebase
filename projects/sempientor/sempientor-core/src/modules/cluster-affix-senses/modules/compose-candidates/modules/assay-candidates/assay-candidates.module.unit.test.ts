import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { AssayCandidatesModule } from "./assay-candidates.module";
import { AssayCandidatesService } from "./assay-candidates.service";

describe(AssayCandidatesModule, () => {
  it("exports the service", () => {
    expectModuleExports(AssayCandidatesModule, AssayCandidatesService);
  });
});
