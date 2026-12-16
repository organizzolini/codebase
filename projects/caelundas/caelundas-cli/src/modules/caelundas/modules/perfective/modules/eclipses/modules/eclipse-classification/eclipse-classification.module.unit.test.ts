import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EclipseClassificationModule } from "./eclipse-classification.module";
import { EclipseClassificationService } from "./eclipse-classification.service";

describe(EclipseClassificationModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      EclipseClassificationModule,
      EclipseClassificationService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      EclipseClassificationModule,
      EclipseClassificationService,
    );
  });
});
