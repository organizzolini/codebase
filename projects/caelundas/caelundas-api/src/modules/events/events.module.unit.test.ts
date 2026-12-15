import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EventsModule } from "./events.module";
import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";
import { EventsReadService } from "./modules/events-read/events-read.service";
import { FilteringReadService } from "./modules/filtering-read/filtering-read.service";

describe(EventsModule, () => {
  it("provides its resolver and services", () => {
    expectModuleProvides(
      EventsModule,
      EventsReadService,
      EventsResolver,
      EventsService,
      FilteringReadService,
    );
  });

  it("exports its services", () => {
    expectModuleExports(EventsModule, EventsReadService, EventsService);
  });
});
