import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { AspectEventFormattingService } from "./aspect-event-formatting.service";

describe(AspectEventFormattingService, () => {
  let service: AspectEventFormattingService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      AspectEventFormattingService,
      { providers: [EphemerisConstantsService] },
    );

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AspectEventFormattingService,
      { providers: [EphemerisConstantsService] },
    );

    expect(instance).toBeInstanceOf(AspectEventFormattingService);
  });

  it("names multi-word bodies in start case for simple aspects", () => {
    const event = service.assembleSimpleAspectEvent({
      aspectName: "quintile",
      aspectSymbol: "Q",
      aspectTag: "Specialty Aspect",
      body1: "lunar apogee",
      body2: "sun",
      log: () => undefined,
      phase: "forming",
      timestamp: moment.utc("2026-02-17T12:00:00.000Z"),
    });

    expect(event.description).toBe("Lunar Apogee forming quintile Sun");
    expect(event.tags).toContain("Lunar Apogee");
    expect(event.tags).not.toContain("Lunar apogee");
  });
});
