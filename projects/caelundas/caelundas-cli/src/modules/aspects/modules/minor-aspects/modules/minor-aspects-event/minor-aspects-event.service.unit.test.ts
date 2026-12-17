import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { AspectEphemerisService } from "../../../aspects-utilities/modules/aspect-ephemeris/aspect-ephemeris.service";
import { AspectEventFormattingService } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";

import { MinorAspectsEventService } from "./minor-aspects-event.service";

describe(MinorAspectsEventService, () => {
  const testingModuleOptions = {
    mocks: [
      AspectEphemerisService,
      AspectsUtilitiesService,
      AspectEventFormattingService,
    ],
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MinorAspectsEventService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(MinorAspectsEventService);
  });
});
