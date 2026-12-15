import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { AssayPhasesModule } from "./assay-phases.module";
import { AssayPhasesService } from "./assay-phases.service";

describe(AssayPhasesModule, () => {
  it("exports the service", () => {
    expectModuleExports(AssayPhasesModule, AssayPhasesService);
  });
});
