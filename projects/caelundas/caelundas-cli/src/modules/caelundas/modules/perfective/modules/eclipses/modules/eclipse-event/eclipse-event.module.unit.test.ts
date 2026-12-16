import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EclipseEventModule } from "./eclipse-event.module";
import { EclipseEventService } from "./eclipse-event.service";

describe(EclipseEventModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EclipseEventModule, EclipseEventService);
  });

  it("exports its service", () => {
    expectModuleExports(EclipseEventModule, EclipseEventService);
  });
});
