import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { aspects } from "../../../../aspects.constants";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { AspectEventFormattingModule } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { PolygramAspectsService } from "./polygram-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";

const aspectsUtilitiesService = new AspectsUtilitiesService(new MathService());

/** Every aspect in orb among bodies at these longitudes. */
function aspectsAt(longitudes: ReadonlyMap<Body, number>): AspectBodies[] {
  const placed = [...longitudes];

  return placed.flatMap(([body1, longitudeBody1], index) =>
    placed.slice(index + 1).flatMap(([body2, longitudeBody2]) =>
      aspects
        .filter((aspect) =>
          aspectsUtilitiesService.isAspect({
            aspect,
            longitudeBody1,
            longitudeBody2,
          }),
        )
        .map((aspect): AspectBodies => ({ aspect, bodies: [body1, body2] })),
    ),
  );
}

/**
 * Star patterns from longitudes: the Moon crosses the last point of a star the
 * slower bodies hold, so the star forms as it arrives and dissolves as it goes.
 */
describe("polygramAspectsService integration", () => {
  let service: PolygramAspectsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(PolygramAspectsService, {
      imports: [
        AspectEventFormattingModule,
        CompoundShapesModule,
        EphemerisConstantsModule,
      ],
      providers: [ProgressiveUtilitiesService],
    });
    service = instance;
  });

  it.each([
    {
      name: "pentagram",
      slow: ["jupiter", "saturn", "uranus", "neptune"] as const,
      spacing: 72,
    },
    {
      name: "hexagram",
      slow: ["jupiter", "saturn", "uranus", "neptune", "pluto"] as const,
      spacing: 60,
    },
  ])(
    "spans the $name the Moon completes as it crosses 0° Aries",
    ({ name, slow, spacing }) => {
      const start = moment.utc("2026-03-21T00:00:00.000Z");
      const events: DetectedCalendarEvent[] = [];
      let previousAspectBodies: AspectBodies[] = [];

      for (let step = -200; step <= 200; step += 1) {
        const longitudes = new Map<Body, number>([
          ["moon", (360 + step / 20) % 360],
          ...slow.map((body, index): [Body, number] => [
            body,
            (index + 1) * spacing,
          ]),
        ]);
        const currentAspectBodies = aspectsAt(longitudes);
        events.push(
          ...service.detect({
            currentAspectBodies,
            minute: start.clone().add(step, "minutes"),
            previousAspectBodies,
          }),
        );
        previousAspectBodies = currentAspectBodies;
      }
      const spans = service.detectProgressive(events);

      expect(events.map(({ tags }) => tags[5])).toStrictEqual([
        "Forming",
        "Dissolving",
      ]);
      expect(spans).toHaveLength(1);
      expect(spans[0]?.description).toContain(`Moon`);
      expect(spans[0]?.description).toContain(name);
      expect(spans[0]?.start.isBefore(start)).toBe(true);
      expect(spans[0]?.end.isAfter(start)).toBe(true);
    },
  );
});
