import { describe, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InferenceModule } from "./inference.module";
import { InferenceService } from "./inference.service";

describe(InferenceModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(InferenceModule, InferenceService);
    expectModuleExports(InferenceModule, InferenceService);
  });

  it("imports the logger", () => {
    expectModuleImports(InferenceModule, LoggerModule);
  });
});
