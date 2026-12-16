import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { RenderSummariesModule } from "./render-summaries.module";
import { RenderSummariesService } from "./render-summaries.service";

describe(RenderSummariesModule, () => {
  it("exports the service", () => {
    expectModuleExports(RenderSummariesModule, RenderSummariesService);
  });
});
