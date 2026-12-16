import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EclipseGeometryModule } from "./eclipse-geometry.module";
import { EclipseGeometryService } from "./eclipse-geometry.service";

describe(EclipseGeometryModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EclipseGeometryModule, EclipseGeometryService);
  });

  it("exports its service", () => {
    expectModuleExports(EclipseGeometryModule, EclipseGeometryService);
  });
});
