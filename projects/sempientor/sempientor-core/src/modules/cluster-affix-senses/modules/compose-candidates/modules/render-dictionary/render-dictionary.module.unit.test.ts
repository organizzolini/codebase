import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { RenderDictionaryModule } from "./render-dictionary.module";
import { RenderDictionaryService } from "./render-dictionary.service";

describe(RenderDictionaryModule, () => {
  it("exports the service", () => {
    expectModuleExports(RenderDictionaryModule, RenderDictionaryService);
  });
});
