import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PromptModule } from "./prompt.module";
import { PromptService } from "./prompt.service";

describe(PromptModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(PromptModule, PromptService);
    expectModuleExports(PromptModule, PromptService);
  });
});
