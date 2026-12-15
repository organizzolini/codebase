import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { SynthesizeDefinitionsModule } from "./synthesize-definitions.module";
import { SynthesizeDefinitionsService } from "./synthesize-definitions.service";

describe(SynthesizeDefinitionsModule, () => {
  it("exports the service", () => {
    expectModuleExports(
      SynthesizeDefinitionsModule,
      SynthesizeDefinitionsService,
    );
  });
});
