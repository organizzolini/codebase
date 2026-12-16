import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InputSchemaModule } from "../input-schema/input-schema.module";

import { InputPromptingModule } from "./input-prompting.module";
import { InputPromptingService } from "./input-prompting.service";

describe(InputPromptingModule, () => {
  it("exports and provides InputPromptingService", () => {
    expectModuleExports(InputPromptingModule, InputPromptingService);
    expectModuleProvides(InputPromptingModule, InputPromptingService);
  });

  it("imports the module whose description it prompts from", () => {
    expectModuleImports(InputPromptingModule, InputSchemaModule);
  });
});
