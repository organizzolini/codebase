import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ComposeCandidatesModule } from "./compose-candidates.module";
import { ComposeCandidatesService } from "./compose-candidates.service";

describe(ComposeCandidatesModule, () => {
  it("exports the service", () => {
    expectModuleExports(ComposeCandidatesModule, ComposeCandidatesService);
  });
});
