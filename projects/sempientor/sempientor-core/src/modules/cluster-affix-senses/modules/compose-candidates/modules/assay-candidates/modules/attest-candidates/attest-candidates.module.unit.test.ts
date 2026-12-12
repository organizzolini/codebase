import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { AttestCandidatesModule } from "./attest-candidates.module";
import { AttestCandidatesService } from "./attest-candidates.service";

describe(AttestCandidatesModule, () => {
  it("exports the service", () => {
    expectModuleExports(AttestCandidatesModule, AttestCandidatesService);
  });
});
