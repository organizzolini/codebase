import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InputSchemaModule } from "./input-schema.module";
import { InputSchemaService } from "./input-schema.service";

describe(InputSchemaModule, () => {
  it("exports and provides InputSchemaService", () => {
    expectModuleExports(InputSchemaModule, InputSchemaService);
    expectModuleProvides(InputSchemaModule, InputSchemaService);
  });
});
