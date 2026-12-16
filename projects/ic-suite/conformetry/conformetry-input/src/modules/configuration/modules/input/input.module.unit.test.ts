import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InputPromptingModule } from "../input-prompting/input-prompting.module";
import { InputSchemaModule } from "../input-schema/input-schema.module";

import { InputModule } from "./input.module";
import { InputService } from "./input.service";
import { InputOptionsModule } from "./modules/input-options/input-options.module";

describe(InputModule, () => {
  it("provides InputService and exports it with its option parsing", () => {
    expectModuleProvides(InputModule, InputService);
    expectModuleExports(InputModule, InputService, InputOptionsModule);
  });

  it("imports the modules InputService is assembled from", () => {
    expectModuleImports(
      InputModule,
      InputOptionsModule,
      InputPromptingModule,
      InputSchemaModule,
    );
  });
});
