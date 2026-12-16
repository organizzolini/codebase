import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EclipseTopocentricModule } from "./eclipse-topocentric.module";
import { EclipseTopocentricService } from "./eclipse-topocentric.service";

describe(EclipseTopocentricModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EclipseTopocentricModule, EclipseTopocentricService);
  });

  it("exports its service", () => {
    expectModuleExports(EclipseTopocentricModule, EclipseTopocentricService);
  });
});
