import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MeasureRegistryModule } from "./measure-registry.module";
import { MeasureRegistryService } from "./measure-registry.service";

describe(MeasureRegistryModule, () => {
  it("provides its service", () => {
    expectModuleProvides(MeasureRegistryModule, MeasureRegistryService);
  });

  it("exports its service", () => {
    expectModuleExports(MeasureRegistryModule, MeasureRegistryService);
  });
});
