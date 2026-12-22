import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import { EventFilterCalendarFieldsService } from "./event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";

describe(EventFilterCalendarFieldsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      EventFilterCalendarFieldsService,
      { providers: [EventFilterTimeKeysService, EventFilterValuesService] },
    );

    expect(instance).toBeInstanceOf(EventFilterCalendarFieldsService);
  });
});
