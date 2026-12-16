import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { MorphemizeWordModule } from "./morphemize-word.module";
import { MorphemizeWordService } from "./morphemize-word.service";

describe(MorphemizeWordModule, () => {
  it("exports the service", () => {
    expectModuleExports(MorphemizeWordModule, MorphemizeWordService);
  });
});
