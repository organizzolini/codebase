import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { ComposeCoinagesModule } from "./compose-coinages.module";
import { ComposeCoinagesService } from "./compose-coinages.service";

describe(ComposeCoinagesModule, () => {
  it("exports the service", () => {
    expectModuleExports(ComposeCoinagesModule, ComposeCoinagesService);
  });
});
