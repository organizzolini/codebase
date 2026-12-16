import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { DefineCoinagesModule } from "./define-coinages.module";
import { DefineCoinagesService } from "./define-coinages.service";

describe(DefineCoinagesModule, () => {
  it("exports the service", () => {
    expectModuleExports(DefineCoinagesModule, DefineCoinagesService);
  });
});
