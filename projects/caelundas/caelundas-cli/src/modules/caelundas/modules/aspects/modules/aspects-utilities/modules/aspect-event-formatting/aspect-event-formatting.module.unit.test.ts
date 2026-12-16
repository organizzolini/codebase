import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AspectEventFormattingModule } from "./aspect-event-formatting.module";
import { AspectEventFormattingService } from "./aspect-event-formatting.service";

describe(AspectEventFormattingModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      AspectEventFormattingModule,
      AspectEventFormattingService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      AspectEventFormattingModule,
      AspectEventFormattingService,
    );
  });
});
