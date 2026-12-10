import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ExportCandidatesModule } from "./export-candidates.module";
import { ExportCandidatesService } from "./export-candidates.service";

describe(ExportCandidatesModule, () => {
  it("exports the service", () => {
    expectModuleExports(ExportCandidatesModule, ExportCandidatesService);
  });
});
