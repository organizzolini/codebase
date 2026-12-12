import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ModelVerdictsModule } from "./model-verdicts.module";
import { ModelVerdictsService } from "./model-verdicts.service";

describe(ModelVerdictsModule, () => {
  it("exports the service", () => {
    expectModuleExports(ModelVerdictsModule, ModelVerdictsService);
  });
});
