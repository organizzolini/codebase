import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SelectingModule } from "./selecting.module";
import { SelectingService } from "./selecting.service";

describe(SelectingModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SelectingModule, SelectingService);
  });

  it("exports its service", () => {
    expectModuleExports(SelectingModule, SelectingService);
  });
});
