import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EventsModule } from "./events.module";
import { EventsService } from "./events.service";

describe(EventsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EventsModule, EventsService);
  });

  it("exports its service", () => {
    expectModuleExports(EventsModule, EventsService);
  });
});
