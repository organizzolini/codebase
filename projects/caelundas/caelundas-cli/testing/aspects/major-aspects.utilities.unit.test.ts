import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { createMajorAspectsService } from "./major-aspects.utilities";

import type { EphemerisService } from "../../src/modules/ephemeris/ephemeris.service";

describe("major aspects utilities", () => {
  describe(createMajorAspectsService, () => {
    it("wires a service over the given ephemeris", () => {
      const service = createMajorAspectsService(createMock<EphemerisService>());

      expect(service.constructor.name).toBe("MajorAspectsService");
    });
  });
});
