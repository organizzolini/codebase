import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ProgressiveCompoundEventModule } from "./progressive-compound-event.module";
import { ProgressiveCompoundEventService } from "./progressive-compound-event.service";

describe(ProgressiveCompoundEventModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      ProgressiveCompoundEventModule,
      ProgressiveCompoundEventService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      ProgressiveCompoundEventModule,
      ProgressiveCompoundEventService,
    );
  });
});
