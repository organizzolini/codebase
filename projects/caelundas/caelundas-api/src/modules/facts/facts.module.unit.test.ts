import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FactsModule } from "./facts.module";
import { FactsService } from "./facts.service";

describe(FactsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(FactsModule, FactsService);
  });

  it("exports its service", () => {
    expectModuleExports(FactsModule, FactsService);
  });
});
