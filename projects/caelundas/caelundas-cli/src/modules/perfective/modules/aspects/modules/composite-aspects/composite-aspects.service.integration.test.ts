import { Test } from "@nestjs/testing";
import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import { aspects } from "../../aspects.constants";
import { AspectsUtilitiesService } from "../aspects-utilities/aspects-utilities.service";

import { CompositeAspectsModule } from "./composite-aspects.module";
import { CompositeAspectsService } from "./composite-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../aspects.types";

/** The bodies that hold still while the Moon crosses. */
const SLOW_BODIES: readonly Body[] = [
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
];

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
 * Patterns from longitudes: the Moon crosses the last point of a pattern the
 * slower bodies hold, so it forms as the Moon arrives and dissolves as it goes.
 */
describe("compositeAspectsService integration", () => {
  let service: CompositeAspectsService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [CompositeAspectsModule],
    }).compile();
    service = module.get(CompositeAspectsService);
  });

  it.each([
    { longitudes: [60, 210, 30], name: "boomerang" },
    { longitudes: [90, 210, 300], name: "butterfly" },
    { longitudes: [60, 120, 180], name: "cradle" },
    { longitudes: [90, 180, 270], name: "grand cross" },
    { longitudes: [120, 240], name: "grand trine" },
    { longitudes: [90, 225], name: "hammer" },
    { longitudes: [60, 120, 180, 240, 300], name: "hexagram" },
    { longitudes: [45, 180, 225], name: "hourglass" },
    { longitudes: [120, 240, 180], name: "kite" },
    { longitudes: [60, 180, 240], name: "mystic rectangle" },
    { longitudes: [72, 144, 216, 288], name: "pentagram" },
    { longitudes: [0, 1], name: "stellium" },
    { longitudes: [180, 90], name: "t-square" },
    { longitudes: [60, 210], name: "yod" },
  ])(
    "spans the $name the Moon completes as it crosses 0° Aries",
    ({ longitudes, name }) => {
      const start = moment.utc("2026-03-21T00:00:00.000Z");
      const events: DetectedCalendarEvent[] = [];
      let previousAspectBodies: AspectBodies[] = [];

      for (let step = -200; step <= 200; step += 1) {
        const longitudeByBody = new Map<Body, number>([
          ["moon", (360 + step / 20) % 360],
          ...longitudes.map((longitude, index): [Body, number] => [
            SLOW_BODIES[index] ?? "sun",
            longitude,
          ]),
        ]);
        const currentAspectBodies = aspectsAt(longitudeByBody);
        events.push(
          ...service
            .detect({
              currentAspectBodies,
              minute: start.clone().add(step, "minutes"),
              previousAspectBodies,
            })
            .filter(({ description }) => description.includes(` ${name} `)),
        );
        previousAspectBodies = currentAspectBodies;
      }
      const spans = service.detectProgressive(events);

      expect(events.map(({ tags }) => tags[5])).toStrictEqual([
        "Forming",
        "Dissolving",
      ]);
      const [forming, dissolving] = events;
      const names = ["moon", ...SLOW_BODIES.slice(0, longitudes.length)]
        .map((body) => _.startCase(body))
        .toSorted();

      expect(spans).toStrictEqual([
        {
          description: `${names.join(", ")} ${name}`,
          end: dissolving?.start,
          start: forming?.start,
          summary: forming?.summary,
          tags: forming?.tags.filter((tag) => tag !== "Forming"),
        },
      ]);
      expect(spans[0]?.summary).not.toMatch(/forming|dissolving/u);
      expect(spans[0]?.start.isBefore(start)).toBe(true);
      expect(spans[0]?.end.isAfter(start)).toBe(true);
    },
  );
});
