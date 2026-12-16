import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EventFilterCalendarFieldsModule } from "./event-filter-calendar-fields.module";
import { EventFilterCalendarFieldsService } from "./event-filter-calendar-fields.service";

describe(EventFilterCalendarFieldsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      EventFilterCalendarFieldsModule,
      EventFilterCalendarFieldsService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      EventFilterCalendarFieldsModule,
      EventFilterCalendarFieldsService,
    );
  });
});
