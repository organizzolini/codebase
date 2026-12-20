import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { AspectEventFormattingService } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";

import { SpecialtyAspectsEventService } from "./specialty-aspects-event.service";

describe(SpecialtyAspectsEventService, () => {
  const testingModuleOptions = {
    mocks: [
      AspectsUtilitiesService,
      AspectEventFormattingService,
      EphemerisService,
    ],
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SpecialtyAspectsEventService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(SpecialtyAspectsEventService);
  });
});
