import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { ProgressiveCompoundEventService } from "./progressive-compound-event.service";

describe(ProgressiveCompoundEventService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ProgressiveCompoundEventService,
      { providers: [EphemerisConstantsService] },
    );

    expect(instance).toBeInstanceOf(ProgressiveCompoundEventService);
  });
});
