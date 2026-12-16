import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EventsResolver } from "../../events.resolver";

import { EventsReadModule } from "./events-read.module";
import { EventsReadService } from "./events-read.service";

describe(EventsReadModule, () => {
  it("provides its service and the resolver that reads through it", () => {
    expectModuleProvides(EventsReadModule, EventsReadService, EventsResolver);
  });

  it("exports its service", () => {
    expectModuleExports(EventsReadModule, EventsReadService);
  });
});
