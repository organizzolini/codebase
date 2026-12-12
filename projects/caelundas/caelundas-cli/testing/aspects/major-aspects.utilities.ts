import { LoggerService } from "@codebase/observability";

import { MajorAspectsService } from "../../src/modules/caelundas/modules/aspects/modules/major-aspects/major-aspects.service";
import { MajorAspectEventService } from "../../src/modules/caelundas/modules/aspects/modules/major-aspects/modules/major-aspect-event/major-aspect-event.service";
import { MajorAspectProgressiveService } from "../../src/modules/caelundas/modules/aspects/modules/major-aspects/modules/major-aspect-progressive/major-aspect-progressive.service";
import { AspectsUtilitiesService } from "../../src/modules/caelundas/modules/aspects/modules/utilities/aspects-utilities.service";
import { AspectEphemerisService } from "../../src/modules/caelundas/modules/aspects/modules/utilities/modules/calculation/aspect-ephemeris.service";
import { ProgressiveAspectService } from "../../src/modules/caelundas/modules/aspects/modules/utilities/modules/progressive-aspect/progressive-aspect.service";
import { ProgressiveUtilitiesService } from "../../src/modules/caelundas/modules/progressive-utilities/progressive-utilities.service";
import { MathService } from "../../src/modules/ephemeris/modules/math/math.service";

import type { EphemerisService } from "../../src/modules/ephemeris/ephemeris.service";

// 🌎 Public Functions

/**
 * A `MajorAspectsService` wired by hand from real collaborators over the given ephemeris mock, without booting Nest.
 */
export function createMajorAspectsService(
  ephemerisService: EphemerisService,
): MajorAspectsService {
  const mathService = new MathService();
  const aspectsUtilitiesService = new AspectsUtilitiesService(mathService);

  return new MajorAspectsService(
    new LoggerService(),
    new AspectEphemerisService(ephemerisService),
    aspectsUtilitiesService,
    new MajorAspectEventService(new LoggerService(), aspectsUtilitiesService),
    new MajorAspectProgressiveService(
      new ProgressiveAspectService(new LoggerService()),
      new ProgressiveUtilitiesService(new LoggerService()),
    ),
  );
}

// 🔏 Private Functions
